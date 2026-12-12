// Write the Query: a small shop's database and questions answered by
// typing real SQL (SQLite, run in the browser by sql.js). A query is right
// when its result has the same rows as the answer's (column names don't
// matter; row order only when the question asks for an order). Each round
// also has a `trap`: the query people usually write first, which gives a
// different answer; the tests check both. Made-up shop and people.

export const SQL_LESSONS = {
  "ws-which-rows": {
    game: "write-the-query",
    title: "Decide which rows count",
    summary:
      "'Orders' in a question usually means real ones: paid, not cancelled, not tests. Counting every row in the table answers a different question.",
    defend: "Before you aggregate, write the WHERE clause that says which rows the question is about.",
  },
  "ws-distinct": {
    game: "write-the-query",
    title: "Count people, not rows",
    summary:
      "COUNT(customer_id) counts orders that have a customer, not customers. Someone with three orders is counted three times.",
    defend: "Use COUNT(DISTINCT ...) when the question is about how many different things.",
  },
  "ws-null": {
    game: "write-the-query",
    title: "NULL isn't a value",
    summary:
      "column = NULL is never true, and NOT IN (a list with a NULL in it) returns nothing at all. Both fail silently: the query runs and the answer is wrong.",
    defend: "Use IS NULL and IS NOT NULL, and NOT EXISTS (or a LEFT JOIN) instead of NOT IN when the list can hold NULLs.",
  },
  "ws-left-join": {
    game: "write-the-query",
    title: "Find what's missing with a LEFT JOIN",
    summary:
      "An inner join keeps only matches, so customers without orders, or products never sold, disappear from the result.",
    defend: "LEFT JOIN from the thing you're asking about, and look for NULLs on the other side.",
  },
  "ws-fanout": {
    game: "write-the-query",
    title: "Joins multiply rows",
    summary:
      "Joining orders to refunds repeats an order once per refund, so its amount is summed twice. Totals grow with no error.",
    defend: "Total each table on its own (or in a subquery) before combining, and check row counts after a join.",
  },
  "ws-group": {
    game: "write-the-query",
    title: "Group, then filter groups with HAVING",
    summary:
      "WHERE filters rows before grouping; HAVING filters the groups after. 'Cities with more than two customers' needs HAVING COUNT(*) > 2.",
    defend: "Put conditions on single rows in WHERE and conditions on totals in HAVING.",
  },
  "ws-order": {
    game: "write-the-query",
    title: "'Top' needs ORDER BY",
    summary:
      "Without ORDER BY, rows come back in whatever order the database likes, and LIMIT 1 picks an arbitrary row.",
    defend: "Whenever a question says top, first, latest or largest, sort explicitly, and break ties on purpose.",
  },
};

export const SCHEMA = {
  customers: {
    columns: [["id", "INTEGER"], ["name", "TEXT"], ["city", "TEXT"], ["joined", "TEXT"]],
    rows: [
      [1, "Aina", "KL", "2025-11-02"],
      [2, "Ben", "Penang", "2025-12-14"],
      [3, "Chen", "KL", "2026-01-05"],
      [4, "Devi", "Johor", "2026-01-20"],
      [5, "Eric", "KL", "2026-02-11"],
      [6, "Farah", "Penang", "2026-02-28"],
      [7, "Gopal", "Johor", "2026-03-03"],
      [8, "Hana", "KL", "2026-03-15"],
    ],
  },
  products: {
    columns: [["id", "INTEGER"], ["name", "TEXT"], ["category", "TEXT"], ["price", "REAL"]],
    rows: [
      [1, "Roller blind", "blinds", 189],
      [2, "Venetian blind", "blinds", 260],
      [3, "Curtain track", "hardware", 45],
      [4, "Motor kit", "hardware", 410],
      [5, "Blackout lining", "fabric", 35],
    ],
  },
  orders: {
    columns: [["id", "INTEGER"], ["customer_id", "INTEGER"], ["order_date", "TEXT"], ["status", "TEXT"], ["coupon", "TEXT"], ["amount", "REAL"]],
    rows: [
      [101, 1, "2026-02-03", "paid", null, 378],
      [102, 1, "2026-03-10", "paid", "SAVE10", 234],
      [103, 2, "2026-03-12", "paid", null, 260],
      [104, 3, "2026-03-15", "paid", null, 820],
      [105, 3, "2026-03-18", "cancelled", null, 410],
      [106, 4, "2026-03-21", "paid", "SAVE10", 81],
      [107, 5, "2026-04-02", "paid", null, 599],
      [108, 2, "2026-04-05", "paid", null, 90],
      [109, null, "2026-04-06", "paid", null, 45],
      [110, 6, "2026-04-09", "cancelled", "SAVE10", 189],
    ],
  },
  order_items: {
    columns: [["order_id", "INTEGER"], ["product_id", "INTEGER"], ["qty", "INTEGER"]],
    rows: [
      [101, 1, 2],
      [102, 2, 1],
      [103, 2, 1],
      [104, 4, 2],
      [105, 4, 1],
      [106, 3, 2],
      [107, 1, 1],
      [107, 4, 1],
      [108, 3, 2],
      [109, 3, 1],
      [110, 1, 1],
    ],
  },
  refunds: {
    columns: [["id", "INTEGER"], ["order_id", "INTEGER"], ["amount", "REAL"]],
    rows: [
      [1, 103, 60],
      [2, 104, 100],
      [3, 104, 50],
    ],
  },
};

const lit = (v) => (v === null ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);

// The CREATE and INSERT statements for the shop, for sql.js.
export function schemaSql(schema = SCHEMA) {
  return Object.entries(schema)
    .map(([t, { columns, rows }]) =>
      [
        `CREATE TABLE ${t} (${columns.map(([c, ty]) => `${c} ${ty}`).join(", ")});`,
        ...rows.map((r) => `INSERT INTO ${t} VALUES (${r.map(lit).join(", ")});`),
      ].join("\n"),
    )
    .join("\n");
}

export const SCENARIOS = [
  {
    id: "paid-orders",
    question: "How many orders were paid?",
    answer: "SELECT COUNT(*) FROM orders WHERE status = 'paid';",
    trap: "SELECT COUNT(*) FROM orders;",
    why: "Two orders were cancelled. COUNT(*) on the whole table gives 10; only 8 were paid.",
    lesson: "ws-which-rows",
  },
  {
    id: "march-revenue",
    question: "What was the revenue from paid orders placed in March 2026?",
    answer: "SELECT SUM(amount) FROM orders WHERE status = 'paid' AND order_date >= '2026-03-01' AND order_date < '2026-04-01';",
    trap: "SELECT SUM(amount) FROM orders WHERE order_date >= '2026-03-01' AND order_date < '2026-04-01';",
    why: "March has five orders, but order 105 (RM 410) was cancelled: 234 + 260 + 820 + 81 = RM 1,395.",
    lesson: "ws-which-rows",
  },
  {
    id: "buyers",
    question: "How many different customers placed at least one paid order?",
    answer: "SELECT COUNT(DISTINCT customer_id) FROM orders WHERE status = 'paid';",
    trap: "SELECT COUNT(customer_id) FROM orders WHERE status = 'paid';",
    why: "Aina and Ben each have two paid orders, so counting rows gives 7. Five different customers paid (the guest order has no customer).",
    lesson: "ws-distinct",
  },
  {
    id: "no-coupon",
    question: "How many paid orders used no coupon?",
    answer: "SELECT COUNT(*) FROM orders WHERE status = 'paid' AND coupon IS NULL;",
    trap: "SELECT COUNT(*) FROM orders WHERE status = 'paid' AND coupon = NULL;",
    why: "coupon = NULL is never true, so it counts 0. IS NULL finds the 6 paid orders without a coupon.",
    lesson: "ws-null",
  },
  {
    id: "never-ordered",
    question: "Which customers have never placed an order? List their names.",
    answer: "SELECT name FROM customers WHERE NOT EXISTS (SELECT 1 FROM orders WHERE orders.customer_id = customers.id);",
    trap: "SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders);",
    why: "The guest order has a NULL customer_id, and NOT IN with a NULL in the list returns no rows at all. Gopal and Hana have never ordered.",
    lesson: "ws-null",
  },
  {
    id: "unsold",
    question: "Which products have never appeared on any order? List their names.",
    answer: "SELECT p.name FROM products p LEFT JOIN order_items i ON i.product_id = p.id WHERE i.product_id IS NULL;",
    trap: "SELECT p.name FROM products p JOIN order_items i ON i.product_id = p.id WHERE i.qty = 0;",
    why: "An inner join drops products with no order lines before the WHERE ever sees them. A LEFT JOIN keeps them, with NULLs: Blackout lining has never sold.",
    lesson: "ws-left-join",
  },
  {
    id: "city-revenue",
    question: "Paid revenue by customer city. One row per city that has any, with the city and the total.",
    answer: "SELECT c.city, SUM(o.amount) FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.status = 'paid' GROUP BY c.city;",
    trap: "SELECT c.city, SUM(o.amount) FROM orders o JOIN customers c ON c.id = o.customer_id GROUP BY c.city;",
    why: "Without the status filter, cancelled orders count: KL gets order 105's RM 410 and Penang order 110's RM 189. Paid only: KL 2,031, Penang 350, Johor 81.",
    lesson: "ws-which-rows",
  },
  {
    id: "net-revenue",
    question: "Total paid revenue minus all refunds, as one number.",
    answer: "SELECT (SELECT SUM(amount) FROM orders WHERE status = 'paid') - (SELECT SUM(amount) FROM refunds);",
    trap: "SELECT SUM(o.amount) - SUM(r.amount) FROM orders o LEFT JOIN refunds r ON r.order_id = o.id WHERE o.status = 'paid';",
    why: "Order 104 has two refunds, so the join repeats it and counts its RM 820 twice. Paid revenue is 2,507, refunds 210: RM 2,297.",
    lesson: "ws-fanout",
  },
  {
    id: "busy-cities",
    question: "Which cities have more than two customers? List the city names.",
    answer: "SELECT city FROM customers GROUP BY city HAVING COUNT(*) > 2;",
    trap: "SELECT city FROM customers GROUP BY city;",
    why: "KL has four customers; Penang and Johor have two each. HAVING filters the groups after counting.",
    lesson: "ws-group",
  },
  {
    id: "top-product",
    question: "Which product sold the most units on paid orders? Give its name only.",
    answer: "SELECT p.name FROM order_items i JOIN orders o ON o.id = i.order_id JOIN products p ON p.id = i.product_id WHERE o.status = 'paid' GROUP BY p.id ORDER BY SUM(i.qty) DESC LIMIT 1;",
    trap: "SELECT p.name FROM order_items i JOIN products p ON p.id = i.product_id GROUP BY p.id LIMIT 1;",
    why: "Curtain track sold 5 units on paid orders (2 + 2 + 1). Without ORDER BY, LIMIT 1 just returns whichever group comes first.",
    lesson: "ws-order",
  },
  {
    id: "first-orders",
    question: "For each customer who has ordered, their name and the date of their first order (any status), earliest first.",
    answer: "SELECT c.name, MIN(o.order_date) AS first_order FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY first_order;",
    trap: "SELECT c.name, o.order_date FROM customers c JOIN orders o ON o.customer_id = c.id ORDER BY o.order_date;",
    ordered: true,
    why: "Without GROUP BY each order is a row, so Aina, Ben and Chen appear twice. MIN per customer gives one first date each.",
    lesson: "ws-group",
  },
];
