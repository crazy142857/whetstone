// Data modeling, hands-on: predict how many rows a join returns. Each
// scenario carries a `check`: the tables as data and the join, which
// tests/joins.test.mjs runs to prove the right option is the real count.

const GAME = {
  slug: "joins",
  name: "Join Explosion",
  pillar: "modeling",
  blurb:
    "Two small tables and a join. How many rows come back? Lookups that keep the count, one-to-many joins that multiply it, left joins that keep the lonely rows, and the WHERE clause that quietly undoes them.",
  intro:
    "Most wrong totals in SQL and Power BI come from a join returning more (or fewer) rows than the person writing it expected. Each round shows two tiny tables and a join. Count the rows in your head before the database does.",
  how: [
    "Each round: two small tables and the join someone ran.",
    "Pick how many rows come back (or what the total comes to).",
    "100 points for the right count. The reveal walks through it row by row.",
  ],
  question: "How many rows come back?",
  lessons: {
    "lookup-join": {
      title: "A lookup keeps the row count",
      summary:
        "Joining a table to a lookup whose key is unique (each customer once, each product once) adds columns without adding rows. That's the join most people think they're writing.",
      defend: "Before joining, check the other side's key really is unique: count rows against count of distinct keys.",
    },
    "dim-duplicates": {
      title: "A duplicate in the lookup doubles rows",
      summary:
        "If a lookup holds the same key twice (a price change added as a new row, a customer loaded twice), every matching row on the other side comes back twice, and totals rise.",
      defend: "Enforce a unique key on lookup tables, and test for duplicates in the pipeline.",
    },
    "one-to-many": {
      title: "One-to-many repeats the one",
      summary:
        "Joining customers to their orders gives one row per order, so each customer appears as many times as they have orders. Counting rows then counts orders, not customers.",
      defend: "Know which side is the \"many\". Count the thing you mean (COUNT DISTINCT customer) or aggregate the many side first.",
    },
    "outer-inner": {
      title: "Inner drops, left keeps",
      summary:
        "An inner join keeps only rows with a match on both sides, so a new product with no lookup row, or a customer with no orders, silently disappears. A left join keeps every row of the left table, with blanks where nothing matched.",
      defend: "Use a left join when every row of the main table must stay, and check counts before and after the join.",
    },
    "null-keys": {
      title: "NULL matches nothing",
      summary:
        "A missing key (guest checkout, an unassigned rep) never equals anything, not even another NULL. An inner join drops those rows, and their amounts vanish from totals.",
      defend: "Count NULL keys before joining, and use a left join (or map them to an \"Unknown\" member) so they stay.",
    },
    "many-many": {
      title: "Many-to-many multiplies",
      summary:
        "When both sides can repeat the key, each match pairs every row on one side with every row on the other: 3 × 2 rows, not 3 + 2. Joining two fact tables on a shared key does exactly this.",
      defend: "Aggregate each fact table to the shared key first, then join the summaries.",
    },
    "join-condition": {
      title: "Check what the condition really does",
      summary:
        "A condition that's always true joins everything to everything, and a filter on the right table in WHERE throws away the rows a left join was meant to keep.",
      defend: "Read the ON clause for which columns it compares, and put conditions on the right table of a left join in ON, not WHERE.",
    },
  },
  scenarios: [
    {
      id: "lookup",
      source: "Orders with customer names",
      situation: "An analyst adds customer names to orders.",
      tables: [
        { title: "orders", columns: ["order_id", "customer_id"], rows: [["O1", "C1"], ["O2", "C1"], ["O3", "C2"]] },
        { title: "customers", columns: ["customer_id", "name"], rows: [["C1", "Aina"], ["C2", "Ben"], ["C3", "Chong"]] },
      ],
      code: "SELECT o.order_id, c.name\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id",
      options: [{ t: "3", right: true }, { t: "6" }, { t: "9" }, { t: "2" }],
      why: "Each order finds exactly one customer, because customer_id is unique in customers. O1 and O2 match Aina, O3 matches Ben: 3 rows, the same as orders. Chong has no orders and doesn't appear.",
      lesson: "lookup-join",
      check: { join: "inner", leftKey: "customer_id", rightKey: "customer_id" },
    },
    {
      id: "customers-orders",
      source: "Customers and their orders",
      situation: "Starting from customers this time, the analyst joins their orders.",
      tables: [
        { title: "customers", columns: ["customer_id", "name"], rows: [["C1", "Aina"], ["C2", "Ben"], ["C3", "Chong"]] },
        { title: "orders", columns: ["order_id", "customer_id"], rows: [["O1", "C1"], ["O2", "C1"], ["O3", "C2"], ["O4", "C1"]] },
      ],
      code: "SELECT c.name, o.order_id\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id",
      options: [{ t: "3" }, { t: "4", right: true }, { t: "12" }, { t: "5" }],
      why: "One row per matching order: Aina has 3 (O1, O2, O4), Ben 1 (O3), Chong none. 3 + 1 = 4 rows. Aina now appears three times, so counting rows here counts orders, not customers.",
      lesson: "one-to-many",
      check: { join: "inner", leftKey: "customer_id", rightKey: "customer_id" },
    },
    {
      id: "customers-orders-left",
      source: "Every customer, with orders if any",
      situation: "Same tables, but now a LEFT JOIN, so customers without orders should stay.",
      tables: [
        { title: "customers", columns: ["customer_id", "name"], rows: [["C1", "Aina"], ["C2", "Ben"], ["C3", "Chong"]] },
        { title: "orders", columns: ["order_id", "customer_id"], rows: [["O1", "C1"], ["O2", "C1"], ["O3", "C2"], ["O4", "C1"]] },
      ],
      code: "SELECT c.name, o.order_id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id",
      options: [{ t: "3" }, { t: "12" }, { t: "5", right: true }, { t: "4" }],
      why: "The 4 matched rows as before, plus one row for Chong with a blank order_id, because a left join keeps every customer. 4 + 1 = 5.",
      lesson: "outer-inner",
      check: { join: "left", leftKey: "customer_id", rightKey: "customer_id" },
    },
    {
      id: "promos",
      source: "Order lines with promotions",
      situation: "Each product can be in several promotions. The analyst joins order lines to promotions on product.",
      tables: [
        { title: "order_lines", columns: ["line", "product"], rows: [["L1", "P1"], ["L2", "P1"], ["L3", "P1"], ["L4", "P2"], ["L5", "P2"]] },
        { title: "promotions", columns: ["product", "promo"], rows: [["P1", "Raya"], ["P1", "Clearance"], ["P2", "Raya"]] },
      ],
      code: "SELECT l.line, p.promo\nFROM order_lines l\nJOIN promotions p ON p.product = l.product",
      options: [{ t: "5" }, { t: "8", right: true }, { t: "3" }, { t: "15" }],
      why: "Every P1 line pairs with both P1 promotions: 3 × 2 = 6. Every P2 line pairs with its one promotion: 2 × 1 = 2. 6 + 2 = 8 rows from 5 lines, so summing line amounts now overstates sales.",
      lesson: "many-many",
      check: { join: "inner", leftKey: "product", rightKey: "product" },
    },
    {
      id: "dup-product",
      source: "Sales with product prices",
      situation: "Someone added P1's new price as a second row instead of updating the old one. The sales report joins sales to products.",
      tables: [
        { title: "sales", columns: ["sale", "product"], rows: [["S1", "P1"], ["S2", "P1"], ["S3", "P2"], ["S4", "P2"]] },
        { title: "products", columns: ["product", "price"], rows: [["P1", "120"], ["P1", "135"], ["P2", "80"]] },
      ],
      code: "SELECT s.sale, p.price\nFROM sales s\nJOIN products p ON p.product = s.product",
      options: [{ t: "4" }, { t: "6", right: true }, { t: "8" }, { t: "2" }],
      why: "Each P1 sale matches both P1 rows: 2 × 2 = 4. P2 sales match once: 2. 4 + 2 = 6 rows from 4 sales, and P1's sales are counted twice at two different prices.",
      lesson: "dim-duplicates",
      check: { join: "inner", leftKey: "product", rightKey: "product" },
    },
    {
      id: "guest-orders",
      source: "Revenue by customer segment",
      situation: "Guest checkouts have no customer_id. The analyst joins orders to customers to get each order's segment.",
      tables: [
        { title: "orders", columns: ["order_id", "customer_id"], rows: [["O1", "C1"], ["O2", "NULL"], ["O3", "C2"], ["O4", "NULL"], ["O5", "C1"]] },
        { title: "customers", columns: ["customer_id", "segment"], rows: [["C1", "Trade"], ["C2", "Retail"]] },
      ],
      code: "SELECT o.order_id, c.segment\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id",
      options: [{ t: "5" }, { t: "2" }, { t: "0" }, { t: "3", right: true }],
      why: "O1, O3 and O5 match a customer. O2 and O4 have NULL keys, and NULL never equals anything, so the inner join drops them: 3 rows. Two orders' revenue is now missing from every segment.",
      lesson: "null-keys",
      check: { join: "inner", leftKey: "customer_id", rightKey: "customer_id" },
    },
    {
      id: "where-left",
      source: "Customers and their 2026 orders",
      situation: "The aim is every customer, with their 2026 orders where they have any. The filter went in the WHERE clause.",
      tables: [
        { title: "customers", columns: ["customer_id", "name"], rows: [["C1", "Aina"], ["C2", "Ben"], ["C3", "Chong"]] },
        { title: "orders", columns: ["order_id", "customer_id", "year"], rows: [["O1", "C1", "2026"], ["O2", "C2", "2025"]] },
      ],
      code: "SELECT c.name, o.order_id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.year = 2026",
      options: [{ t: "3" }, { t: "1", right: true }, { t: "2" }, { t: "4" }],
      why: "The left join gives Aina + O1, Ben + O2 and Chong with blanks. Then WHERE keeps only rows whose year is 2026: Ben's is 2025 and Chong's is blank, so 1 row is left. Moving the condition into ON (AND o.year = 2026) gives the intended 3.",
      lesson: "join-condition",
      check: { join: "left", leftKey: "customer_id", rightKey: "customer_id", where: { col: "year", eq: "2026" } },
    },
    {
      id: "count-customers",
      source: "Customers who ordered in March",
      situation: "The query counts rows after joining customers to March orders, and returns 7. How many customers ordered?",
      tables: [
        { title: "customers", columns: ["customer_id"], rows: [["C1"], ["C2"], ["C3"], ["C4"]] },
        { title: "march_orders", columns: ["order_id", "customer_id"], rows: [["O1", "C1"], ["O2", "C1"], ["O3", "C2"], ["O4", "C1"], ["O5", "C3"], ["O6", "C2"], ["O7", "C1"]] },
      ],
      code: "SELECT COUNT(*)\nFROM customers c\nJOIN march_orders o ON o.customer_id = c.customer_id",
      question: "How many customers ordered in March?",
      options: [{ t: "4" }, { t: "7" }, { t: "1" }, { t: "3", right: true }],
      why: "COUNT(*) counts joined rows, one per order: 7. The customers are C1 (4 orders), C2 (2) and C3 (1): 3 customers. C4 didn't order. COUNT(DISTINCT c.customer_id) gives 3.",
      lesson: "one-to-many",
      check: { join: "inner", leftKey: "customer_id", rightKey: "customer_id", distinct: "customer_id" },
    },
    {
      id: "always-true",
      source: "Store targets",
      situation: "A typo compares the targets table's store_id with itself, so the condition is always true.",
      tables: [
        { title: "stores", columns: ["store_id"], rows: [["KL"], ["PG"], ["JB"]] },
        { title: "targets", columns: ["store_id", "month"], rows: [["KL", "Jan"], ["PG", "Jan"], ["JB", "Jan"], ["KL", "Feb"]] },
      ],
      code: "SELECT s.store_id, t.month\nFROM stores s\nJOIN targets t ON t.store_id = t.store_id",
      options: [{ t: "12", right: true }, { t: "4" }, { t: "3" }, { t: "7" }],
      why: "An always-true condition pairs every store with every target row: 3 × 4 = 12, a cross join. Comparing s.store_id = t.store_id gives the intended 4.",
      lesson: "join-condition",
      check: { join: "cross" },
    },
    {
      id: "two-facts",
      source: "Sales and returns per customer",
      situation: "To get sales and returns side by side, the analyst joins the two fact tables on customer and sums both.",
      tables: [
        { title: "sales", columns: ["customer_id", "amount"], rows: [["C1", "100"], ["C1", "200"]] },
        { title: "returns", columns: ["customer_id", "amount"], rows: [["C1", "10"], ["C1", "20"], ["C1", "30"]] },
      ],
      code: "SELECT SUM(s.amount) AS sales, SUM(r.amount) AS returns\nFROM sales s\nJOIN returns r ON r.customer_id = s.customer_id",
      question: "What does the query report as total sales?",
      options: [{ t: "300" }, { t: "600" }, { t: "900", right: true }, { t: "1,800" }],
      why: "The join pairs each of the 2 sales with each of the 3 returns: 6 rows. Each sale appears 3 times, so sales sum to (100 + 200) × 3 = 900, and returns to (10 + 20 + 30) × 2 = 120. Sum each table per customer first, then join the totals: 300 and 60.",
      lesson: "many-many",
      check: { join: "inner", leftKey: "customer_id", rightKey: "customer_id", sum: "amount" },
    },
    {
      id: "new-product",
      source: "Sales by category",
      situation: "A new product went on sale before anyone added it to the products table.",
      tables: [
        { title: "sales", columns: ["sale", "product"], rows: [["S1", "P1"], ["S2", "P2"], ["S3", "P9"], ["S4", "P1"]] },
        { title: "products", columns: ["product", "category"], rows: [["P1", "Blinds"], ["P2", "Curtains"]] },
      ],
      code: "SELECT s.sale, p.category\nFROM sales s\nJOIN products p ON p.product = s.product",
      options: [{ t: "4" }, { t: "3", right: true }, { t: "5" }, { t: "0" }],
      why: "S1, S2 and S4 find their product. S3 is P9, which isn't in products, so the inner join drops it: 3 rows, and the new product's sales are missing from every category. A left join keeps it with a blank category.",
      lesson: "outer-inner",
      check: { join: "inner", leftKey: "product", rightKey: "product" },
    },
  ],
};

export default GAME;
