// Build the Query: a question about a small shop's data, and a query with
// a few slots to fill. The result runs live (lib/query/engine.js). A round
// is right when the result matches what `answer` (one option per slot)
// returns, so any equivalent query counts. Made-up customers throughout.

export const QUERY_LESSONS = {
  "q-count-distinct": {
    game: "build-query",
    title: "Count things, not rows",
    summary:
      "COUNT(*) counts rows. When a customer has three orders, they're three rows. 'How many customers' needs COUNT(DISTINCT customer_id).",
    defend: "Before counting, say what one row is. If it isn't the thing you're counting, use COUNT(DISTINCT ...).",
  },
  "q-filter-first": {
    game: "build-query",
    title: "Filter to what the question means",
    summary:
      "Revenue usually means paid orders, not cancelled ones. Leaving out the WHERE gives a bigger, wrong number that still looks plausible.",
    defend: "Read the question for its conditions (paid, this year, active) and put each one in the WHERE.",
  },
  "q-left-join": {
    game: "build-query",
    title: "An INNER JOIN drops what doesn't match",
    summary:
      "INNER JOIN keeps only rows with a match on both sides. Guest orders with no customer, or customers with no orders, quietly disappear. LEFT JOIN keeps them.",
    defend: "If the question says 'all' or 'including', use a LEFT JOIN from the table whose rows must all stay.",
  },
  "q-count-column": {
    game: "build-query",
    title: "COUNT(column) skips NULLs",
    summary:
      "COUNT(*) counts every row, including the empty ones a LEFT JOIN adds. COUNT(orders.id) counts only rows where there really is an order, so a customer with none gets 0.",
    defend: "Count a column that's only filled when the thing exists, especially after a LEFT JOIN.",
  },
  "q-fanout": {
    game: "build-query",
    title: "A join can multiply rows",
    summary:
      "Joining orders to refunds repeats an order once per refund. Summing the order amount after that join counts it twice.",
    defend: "Don't join tables you don't need for the answer, and check row counts before and after any join.",
  },
  "q-null-compare": {
    game: "build-query",
    title: "NULL is never equal, or not equal",
    summary:
      "In SQL, coupon != 'SAVE10' is not true for an empty coupon: comparisons with NULL are unknown, so those rows drop out.",
    defend: "When a column can be empty, say what you want for the empty rows: add OR coupon IS NULL, or test IS NULL directly.",
  },
  "q-group-by": {
    game: "build-query",
    title: "Group by what the question splits by",
    summary:
      "'By segment' and 'by city' are different reports from the same rows. Grouping by the wrong column gives a tidy, confident, wrong answer.",
    defend: "Match the GROUP BY to the words after 'by' or 'per' in the question.",
  },
};

export const TABLES = {
  customers: {
    columns: ["id", "name", "city", "segment"],
    rows: [
      [1, "Aina", "KL", "retail"],
      [2, "Ben", "Penang", "retail"],
      [3, "Chen", "KL", "business"],
      [4, "Devi", "Johor", "retail"],
      [5, "Eric", "KL", "business"],
      [6, "Farah", "Penang", "retail"],
    ],
  },
  orders: {
    columns: ["id", "customer_id", "amount", "status", "coupon"],
    rows: [
      [101, 1, 120, "paid", null],
      [102, 1, 80, "paid", "SAVE10"],
      [103, 2, 200, "paid", null],
      [104, 3, 950, "paid", null],
      [105, 3, 400, "cancelled", null],
      [106, 4, 60, "paid", "SAVE10"],
      [107, 5, 1200, "paid", null],
      [108, 2, 90, "paid", null],
      [109, null, 45, "paid", null],
    ],
  },
  refunds: {
    columns: ["id", "order_id", "amount"],
    rows: [
      [1, 103, 50],
      [2, 104, 100],
      [3, 104, 50],
    ],
  },
};

const PAID = { col: "orders.status", op: "=", value: "paid" };
const JOIN_CUSTOMERS = (type) => ({ table: "customers", type, on: ["orders.customer_id", "customers.id"] });

export const SCENARIOS = [
  {
    id: "how-many-customers",
    question: "How many different customers have placed an order?",
    tables: ["orders"],
    base: { from: "orders" },
    slots: [
      {
        label: "Count",
        options: [
          { t: "COUNT(*)", set: { agg: { fn: "count" } } },
          { t: "COUNT(orders.customer_id)", set: { agg: { fn: "count", col: "orders.customer_id" } } },
          { t: "COUNT(DISTINCT orders.customer_id)", set: { agg: { fn: "count distinct", col: "orders.customer_id" } } },
        ],
        start: 0,
      },
    ],
    answer: [2],
    why: "Nine order rows, eight with a customer, but only five different customers (1 to 5). Aina and Ben ordered twice, Chen twice.",
    lesson: "q-count-distinct",
  },
  {
    id: "paid-revenue",
    question: "What was our revenue? (Revenue means paid orders.)",
    tables: ["orders"],
    base: { from: "orders", agg: { fn: "sum", col: "orders.amount" } },
    slots: [
      {
        label: "Where",
        options: [
          { t: "(no filter)", set: { where: [] } },
          { t: "orders.status = 'paid'", set: { where: [PAID] } },
          { t: "orders.coupon IS NULL", set: { where: [{ col: "orders.coupon", op: "is null" }] } },
        ],
        start: 0,
      },
    ],
    answer: [1],
    why: "All orders add up to RM3,145, but order 105 (RM400) was cancelled. Paid revenue is RM2,745.",
    lesson: "q-filter-first",
  },
  {
    id: "revenue-by-city",
    question: "Paid revenue by city. Don't lose any revenue: guest orders (no customer) should show as a blank city.",
    tables: ["orders", "customers"],
    base: { from: "orders", where: [PAID], groupBy: "customers.city", agg: { fn: "sum", col: "orders.amount" } },
    slots: [
      {
        label: "Join customers",
        options: [
          { t: "INNER JOIN", set: { join: JOIN_CUSTOMERS("inner") } },
          { t: "LEFT JOIN", set: { join: JOIN_CUSTOMERS("left") } },
        ],
        start: 0,
      },
    ],
    answer: [1],
    why: "Order 109 (RM45) has no customer. The INNER JOIN drops it, so the cities add up to RM2,700 instead of RM2,745. The LEFT JOIN keeps it under a blank city.",
    lesson: "q-left-join",
  },
  {
    id: "orders-per-customer",
    question: "Number of orders per customer, including customers who have never ordered (they should show 0).",
    tables: ["customers", "orders"],
    base: { from: "customers", groupBy: "customers.name" },
    slots: [
      {
        label: "Join orders",
        options: [
          { t: "INNER JOIN", set: { join: { table: "orders", type: "inner", on: ["customers.id", "orders.customer_id"] } } },
          { t: "LEFT JOIN", set: { join: { table: "orders", type: "left", on: ["customers.id", "orders.customer_id"] } } },
        ],
        start: 0,
      },
      {
        label: "Count",
        options: [
          { t: "COUNT(*)", set: { agg: { fn: "count" } } },
          { t: "COUNT(orders.id)", set: { agg: { fn: "count", col: "orders.id" } } },
        ],
        start: 0,
      },
    ],
    answer: [1, 1],
    why: "Farah has no orders. An INNER JOIN leaves her out; a LEFT JOIN keeps her as one row of NULLs, which COUNT(*) counts as 1. LEFT JOIN with COUNT(orders.id) gives her 0.",
    lesson: "q-count-column",
  },
  {
    id: "revenue-with-refunds",
    question: "Paid revenue (one total). A colleague's draft also joins refunds 'in case we need them later'.",
    tables: ["orders", "refunds"],
    base: { from: "orders", where: [PAID], agg: { fn: "sum", col: "orders.amount" } },
    slots: [
      {
        label: "Join",
        options: [
          { t: "LEFT JOIN refunds", set: { join: { table: "refunds", type: "left", on: ["orders.id", "refunds.order_id"] } } },
          { t: "(no join)", set: { join: null } },
        ],
        start: 0,
      },
    ],
    answer: [1],
    why: "Order 104 has two refunds, so the join repeats it and its RM950 is counted twice: RM3,695 instead of RM2,745. The refunds aren't needed for this question.",
    lesson: "q-fanout",
  },
  {
    id: "coupon-users",
    question: "How many orders used a coupon?",
    tables: ["orders"],
    base: { from: "orders" },
    slots: [
      {
        label: "Count",
        options: [
          { t: "COUNT(*)", set: { agg: { fn: "count" } } },
          { t: "COUNT(orders.coupon)", set: { agg: { fn: "count", col: "orders.coupon" } } },
          { t: "COUNT(DISTINCT orders.coupon)", set: { agg: { fn: "count distinct", col: "orders.coupon" } } },
        ],
        start: 0,
      },
    ],
    answer: [1],
    why: "COUNT(orders.coupon) counts only rows with a coupon: 102 and 106, so 2. COUNT(*) counts all 9 orders; COUNT(DISTINCT) counts coupon codes (1).",
    lesson: "q-count-column",
  },
  {
    id: "no-save10",
    question: "How many paid orders did NOT use the SAVE10 coupon? (Orders with no coupon count.)",
    tables: ["orders"],
    base: { from: "orders", agg: { fn: "count" } },
    slots: [
      {
        label: "Where",
        options: [
          { t: "status = 'paid' AND coupon != 'SAVE10'", set: { where: [PAID, { col: "orders.coupon", op: "!=", value: "SAVE10" }] } },
          { t: "status = 'paid' AND coupon IS NULL", set: { where: [PAID, { col: "orders.coupon", op: "is null" }] } },
          { t: "status = 'paid'", set: { where: [PAID] } },
        ],
        start: 0,
      },
    ],
    answer: [1],
    why: "Every non-SAVE10 order has an empty coupon, and coupon != 'SAVE10' is never true for NULL, so it returns 0. Of 8 paid orders, 2 used SAVE10: the answer is 6. (In general, write coupon IS NULL OR coupon != 'SAVE10'.)",
    lesson: "q-null-compare",
  },
  {
    id: "by-segment",
    question: "Paid revenue per customer segment (retail or business), for known customers.",
    tables: ["orders", "customers"],
    base: { from: "orders", join: JOIN_CUSTOMERS("inner"), where: [PAID], agg: { fn: "sum", col: "orders.amount" } },
    slots: [
      {
        label: "Group by",
        options: [
          { t: "customers.city", set: { groupBy: "customers.city" } },
          { t: "customers.segment", set: { groupBy: "customers.segment" } },
          { t: "orders.status", set: { groupBy: "orders.status" } },
        ],
        start: 0,
      },
    ],
    answer: [1],
    why: "The question splits by segment: business RM2,150 (Chen 950, Eric 1,200), retail RM550. Grouping by city answers a different question.",
    lesson: "q-group-by",
  },
  {
    id: "cities",
    question: "In how many different cities do our ordering customers live?",
    tables: ["orders", "customers"],
    base: { from: "orders", join: JOIN_CUSTOMERS("inner") },
    slots: [
      {
        label: "Count",
        options: [
          { t: "COUNT(*)", set: { agg: { fn: "count" } } },
          { t: "COUNT(customers.city)", set: { agg: { fn: "count", col: "customers.city" } } },
          { t: "COUNT(DISTINCT customers.city)", set: { agg: { fn: "count distinct", col: "customers.city" } } },
        ],
        start: 1,
      },
    ],
    answer: [2],
    why: "After the join there's one row per order (8 with a customer). Their cities are KL, Penang and Johor: 3 distinct. Farah's Penang doesn't add a city because she never ordered.",
    lesson: "q-count-distinct",
  },
  {
    id: "avg-paid",
    question: "What's the average value of a paid order?",
    tables: ["orders"],
    base: { from: "orders", agg: { fn: "avg", col: "orders.amount" } },
    slots: [
      {
        label: "Where",
        options: [
          { t: "(no filter)", set: { where: [] } },
          { t: "orders.status = 'paid'", set: { where: [PAID] } },
          { t: "orders.amount >= 100", set: { where: [{ col: "orders.amount", op: ">=", value: 100 }] } },
        ],
        start: 0,
      },
    ],
    answer: [1],
    why: "Paid orders total RM2,745 over 8 orders: RM343.13. Including the cancelled RM400 order gives RM349.44; dropping small orders inflates it to RM574.",
    lesson: "q-filter-first",
  },
];
