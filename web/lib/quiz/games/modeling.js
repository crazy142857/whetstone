// Data modeling: grain, keys, joins that multiply rows, history and
// many-to-many. Small made-up tables so each trap is visible.

const GAME = {
  slug: "grain",
  name: "Mind the Grain",
  pillar: "modeling",
  blurb:
    "Revenue tripled after a join. A customer moved state and last year's sales moved with her. Read the tables, find why the numbers are wrong, and model it so they can't be.",
  intro:
    "Most wrong numbers in a warehouse aren't typos. They come from the shape of the data: a join that repeats rows, a table at a different grain than you thought, history that got overwritten. Each round shows a small table. Work out what the model is doing.",
  how: [
    "Each round: a question, a small table and a number that came out of it.",
    "Pick the explanation or modeling choice that gets it right.",
    "100 points for the best call. The reveal shows the arithmetic.",
  ],
  question: "What's going on?",
  lessons: {
    grain: {
      title: "Know the grain",
      summary:
        "The grain is what one row means: one order, one order line, one customer per day. Summing or counting without knowing it gives numbers that look fine and are wrong.",
      defend: "Write down each table's grain (and its key) and check it before aggregating. A table should have one grain only.",
    },
    "fan-out": {
      title: "Joins can multiply rows",
      summary:
        "Joining a table to one with several matching rows repeats the first table's rows. Summing a column after that join counts the same amount several times.",
      defend: "Aggregate each side to the same grain before joining, or sum only columns that belong to the many side.",
    },
    "scd-history": {
      title: "Keep history when it matters",
      summary:
        "If a customer's region or a product's category is simply overwritten, every past sale moves with it. Last year's regional numbers change after the fact.",
      defend: "For attributes whose history matters, keep dated versions (a type 2 slowly changing dimension) and join facts to the version valid at the time.",
    },
    "surrogate-key": {
      title: "Keys that don't change",
      summary:
        "Using a business value (an email, a product code, a phone number) as the key breaks when that value changes or gets reused. Rows split or merge silently.",
      defend: "Give each entity a stable internal key, and keep business identifiers as ordinary attributes that may change.",
    },
    "many-to-many": {
      title: "Many-to-many needs a bridge",
      summary:
        "When one order can have several promotions and one promotion covers many orders, splitting the order's value across them needs a rule. Otherwise each promotion takes the whole amount.",
      defend: "Model it with a bridge table, and decide how value is allocated (split evenly, by weight, or counted once per promotion and never added up).",
    },
    "additive": {
      title: "Not every number adds up",
      summary:
        "Sales add across days and stores. Balances, headcounts and distinct customer counts don't: summing month-end balances or daily active users gives nonsense.",
      defend: "Mark measures as additive, semi-additive (snapshot balances: take the last or the average over time) or non-additive (distinct counts, ratios: recompute).",
    },
  },
  scenarios: [
    {
      id: "fanout-revenue",
      source: "Revenue by order",
      situation:
        "To add product details, an analyst joins orders to order lines, then sums the order total. Revenue comes out at RM 1,000 for two orders that should total RM 400.",
      table: {
        columns: ["order_id", "order_total (RM)", "line", "product"],
        rows: [
          ["A1", "300", "1", "Blind"],
          ["A1", "300", "2", "Motor"],
          ["A1", "300", "3", "Remote"],
          ["B7", "100", "1", "Blind"],
        ],
      },
      options: [
        { t: "Some orders were entered twice in the source" },
        { t: "The join repeats each order's total once per line, so A1 is counted three times", right: true },
        { t: "Order totals include tax, which should be removed" },
      ],
      why: "A1's 300 appears on all three of its lines: 300 × 3 + 100 = 1,000. Sum the order total at order grain (before the join), or sum the line amounts instead.",
      lesson: "fan-out",
    },
    {
      id: "fanout-payments",
      source: "Collections report",
      situation:
        "Invoices are joined to payments to show how much was paid. One invoice was paid in two instalments, and the report shows RM 2,000 invoiced for an invoice of RM 1,000.",
      table: {
        columns: ["invoice", "amount (RM)", "payment", "paid (RM)"],
        rows: [
          ["INV-9", "1,000", "P1", "600"],
          ["INV-9", "1,000", "P2", "400"],
        ],
      },
      options: [
        { t: "Sum payments per invoice first, then join to invoices", right: true },
        { t: "Use the largest payment only" },
        { t: "Divide the invoice amount by 2 everywhere" },
      ],
      why: "Two payment rows make the invoice appear twice. Summing payments to invoice grain first (P1 + P2 = 1,000) gives one row per invoice, so both invoiced and paid are right. Dividing by 2 only works for invoices paid in exactly two parts.",
      lesson: "fan-out",
    },
    {
      id: "mixed-grain",
      source: "Sales table",
      situation:
        "The sales table has daily rows per store, plus a monthly total row per store that finance adds for convenience. Summing a store's March sales gives double the real figure.",
      options: [
        { t: "Exclude any rows over RM 100,000" },
        { t: "Keep one grain per table: daily rows here, monthly totals in their own table or a view", right: true },
        { t: "Teach users to filter out the total rows" },
      ],
      why: "A table holding both daily rows and monthly totals has two grains, so any sum over it counts March twice. Every user has to remember a filter. One grain per table makes the obvious query the right one.",
      lesson: "grain",
    },
    {
      id: "grain-count",
      source: "Customer count",
      situation:
        "\"How many customers bought in March?\" An analyst counts rows in the order lines table for March and reports 12,400.",
      facts: ["March had 3,100 orders with an average of 4 lines each, from 2,600 customers."],
      options: [
        { t: "12,400 is correct: every row is a customer purchase" },
        { t: "It counts order lines; the answer is the distinct count of customer IDs, 2,600", right: true },
        { t: "It should count orders instead: 3,100" },
      ],
      why: "One row is one order line, so counting rows gives 3,100 × 4 = 12,400 lines. Customers who bought is a distinct count of customer IDs: 2,600. Orders (3,100) still double-counts customers who ordered twice.",
      lesson: "grain",
    },
    {
      id: "region-moved",
      source: "Regional review",
      situation:
        "A large customer moved from Penang to Johor in June. Now last year's Penang sales have dropped by RM 2 million in every report, and Johor's have risen.",
      facts: ["The customer table has one row per customer, and region is updated in place."],
      options: [
        { t: "Correct: the customer is in Johor now" },
        { t: "Store the region on each sale as well as on the customer" },
        { t: "Keep dated versions of the customer's region, and join sales to the version valid on the sale date", right: true },
      ],
      why: "Overwriting the region moves all her history to Johor. With dated versions (type 2), 2025 sales join to the Penang row and new sales to Johor. Copying region onto every sale also works for this one field, but it has to be repeated for each attribute and can't be corrected in one place.",
      lesson: "scd-history",
    },
    {
      id: "category-restated",
      source: "Category manager",
      situation:
        "Products were reorganised: \"Outdoor\" was split into \"Patio\" and \"Awnings\". The manager wants this year compared with last year by the new categories.",
      options: [
        { t: "Impossible: last year's sales were recorded under Outdoor" },
        { t: "Use the current category for all years, on purpose, for like-for-like comparison", right: true },
        { t: "Show last year as Outdoor and this year as Patio and Awnings" },
      ],
      why: "History isn't always what you want. For like-for-like comparison, mapping every year's sales to the current categories is correct (a type 1 view). Keep the dated history too, for questions about what was reported at the time. The modeling choice follows the question.",
      lesson: "scd-history",
    },
    {
      id: "email-key",
      source: "CRM merge",
      situation:
        "The customer table is keyed on email address. When customers change email, their history splits into two customers, and the repeat-purchase rate looks lower than it is.",
      options: [
        { t: "Ask customers not to change email" },
        { t: "Give each customer a stable internal ID, keep email as an attribute, and merge the splits", right: true },
        { t: "Key on phone number instead" },
      ],
      why: "Emails, phone numbers and names change and get reused. A stable internal key holds the customer together while those attributes change. Phone numbers have the same problem as email.",
      lesson: "surrogate-key",
    },
    {
      id: "reused-code",
      source: "Product report",
      situation:
        "A discontinued product's code, \"BL-200\", was reused for a new blind this year. Its sales history now shows a strange jump and mixes two different products.",
      options: [
        { t: "It's fine: the code is the product" },
        { t: "Key products on a stable internal ID so a reused code becomes a different product", right: true },
        { t: "Add the year to the product code in reports" },
      ],
      why: "A business code that gets reused makes two products look like one. An internal ID per product keeps them apart, and the code becomes an attribute (with dates, if it can move).",
      lesson: "surrogate-key",
    },
    {
      id: "promo-bridge",
      source: "Promotion report",
      situation:
        "Orders can use several promotions. The report joins orders to promotions and sums order value per promotion. The promotions together \"drove\" RM 1.9 million, but total sales were RM 1.2 million.",
      options: [
        { t: "Some orders must be missing from total sales" },
        { t: "Each order's full value is counted for every promotion it used, so the parts add to more than the whole", right: true },
        { t: "Promotions increased prices" },
      ],
      why: "An order with two promotions counts fully under both. That's fine for \"sales that touched this promotion\" as long as nobody adds them up. For attribution, a bridge table with an allocation rule (split evenly or by discount) makes the parts sum to the whole.",
      lesson: "many-to-many",
    },
    {
      id: "balance-sum",
      source: "Finance dashboard",
      situation:
        "A dashboard sums month-end bank balances across the quarter and reports RM 9 million \"in the bank\" for Q1. The balance never went above RM 3.2 million.",
      table: {
        columns: ["month end", "balance (RM m)"],
        rows: [["Jan", "2.8"], ["Feb", "3.0"], ["Mar", "3.2"]],
      },
      options: [
        { t: "The quarter's figure should be the last balance (3.2) or the average (3.0), not the sum", right: true },
        { t: "The dashboard is right: it's the total for the quarter" },
        { t: "The balances should be converted to daily figures first" },
      ],
      why: "A balance is a snapshot: it adds across accounts but not across time. 2.8 + 3.0 + 3.2 = 9.0 counts the same money three times. Use the closing balance or the average for a period.",
      lesson: "additive",
    },
    {
      id: "distinct-sum",
      source: "Product dashboard",
      situation:
        "Daily active users were about 1,000 every day in a week. The weekly report adds them and says 7,000 users were active that week.",
      options: [
        { t: "7,000 is correct: 7 days × 1,000" },
        { t: "Count distinct users across the week instead: many are the same people each day", right: true },
        { t: "Use the daily average instead: 1,000" },
      ],
      why: "A distinct count doesn't add: someone active every day is counted seven times. Weekly actives must be counted again over the week's raw activity. It will be somewhere between 1,000 and 7,000.",
      lesson: "additive",
    },
  ],
};

export default GAME;
