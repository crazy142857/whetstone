// Data modeling: designing a star schema. Where does each field or table
// belong, and which modeling pattern fits? Made-up company and data.

const GAME = {
  slug: "star-schema",
  name: "Fact or Dimension?",
  pillar: "modeling",
  blurb:
    "Order amount, customer segment, invoice number, three dates on one order, monthly stock levels. Put each piece in the right place in a star schema, so reports are fast, simple and right.",
  intro:
    "A star schema puts the things you measure (facts: amounts, quantities) in the middle and the things you describe them by (dimensions: customer, product, date) around them. Most BI tools, Power BI included, work best with this shape. Each round is a modeling decision. Pick the design that fits.",
  how: [
    "Each round: a field, table or need from a sales data model.",
    "Pick where it belongs or which pattern fits.",
    "100 points for the best design. The reveal explains the pattern.",
  ],
  question: "Where does it belong?",
  lessons: {
    "measures-in-facts": {
      title: "Measures live in the fact table",
      summary:
        "Things you add up or average for each event (amount, quantity, discount, cost) belong in the fact table, at its grain. That's what makes totals by any dimension correct and fast.",
      defend: "Put numeric, additive measures in the fact table, one row per event at a clear grain.",
    },
    "describe-in-dims": {
      title: "Descriptions live in dimensions",
      summary:
        "Fields you filter and group by (customer segment, product category, region) describe the who, what and where. Stored once in a dimension, they can be corrected in one place and used by every fact.",
      defend: "Put descriptive attributes in dimension tables, joined to facts by a key.",
    },
    "degenerate-dimension": {
      title: "Some IDs stay on the fact",
      summary:
        "An invoice or order number has no attributes of its own beyond what's already on the fact. A separate one-column dimension adds a join for nothing.",
      defend: "Keep transaction numbers as a plain column on the fact table (a degenerate dimension).",
    },
    "role-playing": {
      title: "One date dimension, many roles",
      summary:
        "An order has an order date, a ship date and an install date. Building three date tables triples the work; one date dimension, joined three times under different names, does it once.",
      defend: "Keep one date dimension and join it in different roles (order date, ship date) from each date key on the fact.",
    },
    "snapshot-fact": {
      title: "Levels need a snapshot fact",
      summary:
        "Stock on hand, account balances and headcount are levels at a point in time, not events. Recording them as daily or monthly snapshots makes \"stock at month end\" a simple query.",
      defend: "Model levels as periodic snapshot facts, and sum them across items but not across time.",
    },
    "conformed-dims": {
      title: "Share dimensions across facts",
      summary:
        "When sales and returns each have their own product table, \"return rate by category\" means matching two lists that drift apart. A shared (conformed) product dimension makes the comparison a simple join.",
      defend: "Build one dimension per business entity and use it from every fact table.",
    },
    "junk-dimension": {
      title: "Bundle small flags together",
      summary:
        "Yes/no flags and short codes (gift wrap, paid online, express) clutter the fact table, and giving each its own dimension adds many tiny joins. A single \"order flags\" dimension holds the combinations.",
      defend: "Group low-cardinality flags into one junk dimension with a row for each combination used.",
    },
  },
  scenarios: [
    {
      id: "order-amount",
      source: "Sales model",
      situation: "Order line amount (RM), which managers total by month, region and product.",
      options: [
        { t: "In the fact table, as a measure", right: true },
        { t: "In the product dimension" },
        { t: "In its own dimension" },
      ],
      why: "It's a number for each event that people add up by every dimension: a classic measure, so it sits on the fact table at the order-line grain.",
      lesson: "measures-in-facts",
    },
    {
      id: "customer-segment",
      source: "Sales model",
      situation: "Customer segment (Trade, Retail, Project), used to filter and group sales.",
      options: [
        { t: "Copied onto every sales row" },
        { t: "In the customer dimension", right: true },
        { t: "In the fact table as a measure" },
      ],
      why: "Segment describes the customer, so it belongs on the customer dimension, stored once. Copying it onto millions of sales rows means a segment change must be fixed everywhere.",
      lesson: "describe-in-dims",
    },
    {
      id: "invoice-number",
      source: "Sales model",
      situation: "Invoice number. Users sometimes search for one, but it has no other attributes.",
      options: [
        { t: "Its own invoice dimension with one column" },
        { t: "In the customer dimension" },
        { t: "As a plain column on the fact table", right: true },
      ],
      why: "With nothing else to describe, a separate table is an extra join for no gain. Keep it on the fact as a degenerate dimension.",
      lesson: "degenerate-dimension",
    },
    {
      id: "three-dates",
      source: "Orders model",
      situation: "Each order has an order date, a ship date and an install date, and reports need all three (\"installs by week\", \"orders by month\").",
      options: [
        { t: "One date dimension, joined three times as order, ship and install date", right: true },
        { t: "Three separate date tables, one per role" },
        { t: "Store dates as text on the fact" },
      ],
      why: "One date dimension serves all three roles: the fact carries three date keys, and the model joins the same table under three names. Three copies triple the upkeep and drift apart.",
      lesson: "role-playing",
    },
    {
      id: "stock-levels",
      source: "Inventory model",
      situation: "Managers want stock on hand by product and warehouse at the end of each month, for the last two years.",
      options: [
        { t: "Add up all stock movements from the beginning, every time" },
        { t: "A monthly snapshot fact: stock per product and warehouse at each month end", right: true },
        { t: "Put current stock in the product dimension" },
      ],
      why: "Stock is a level, not an event. A snapshot fact gives month-end stock directly. Summing movements from the start is slow and fragile; current stock on the product loses history.",
      lesson: "snapshot-fact",
    },
    {
      id: "returns-product",
      source: "Returns model",
      situation: "A new returns fact table is being built. Sales already has a product dimension. The team wants return rate by product category.",
      options: [
        { t: "Build a new product table for returns" },
        { t: "Copy category onto each returns row" },
        { t: "Reuse the existing product dimension for returns", right: true },
      ],
      why: "A shared product dimension means sales and returns group by the same categories, so the rate is one simple calculation. Separate product tables drift (renamed categories, new products) and the rates stop matching.",
      lesson: "conformed-dims",
    },
    {
      id: "flags",
      source: "Orders model",
      situation: "Each order has five yes/no flags: gift wrap, express, paid online, installer needed, trade discount. Users filter by them.",
      options: [
        { t: "One \"order flags\" dimension with a row for each combination", right: true },
        { t: "Five separate dimensions" },
        { t: "Leave them off the model" },
      ],
      why: "Five flags give at most 32 combinations, so one small dimension holds them all and the fact needs a single key. Five tiny dimensions add five joins; dropping them loses filters users want.",
      lesson: "junk-dimension",
    },
    {
      id: "unit-price",
      source: "Sales model",
      situation: "The price a product was actually sold at on each order line (prices change and discounts vary).",
      options: [
        { t: "In the product dimension" },
        { t: "In the fact table, on the order line", right: true },
        { t: "In a price dimension" },
      ],
      why: "The price paid belongs to the sale event; the same product sells at different prices. The product dimension can hold the current list price as a description, but the sold price is a fact.",
      lesson: "measures-in-facts",
    },
    {
      id: "product-category",
      source: "Sales model",
      situation: "Product category and sub-category, used for slicing sales.",
      options: [
        { t: "In a category fact table" },
        { t: "On the fact table" },
        { t: "In the product dimension", right: true },
      ],
      why: "Category describes the product. In the product dimension it can be changed in one place, and every fact using products gets it.",
      lesson: "describe-in-dims",
    },
    {
      id: "headcount",
      source: "HR model",
      situation: "HR wants headcount by department at each month end, and \"average headcount for the year\".",
      options: [
        { t: "A monthly snapshot fact of employees by department; average the months for the year", right: true },
        { t: "Add up the monthly headcounts for the year" },
        { t: "Count rows in the employee dimension" },
      ],
      why: "Headcount is a level, so a monthly snapshot gives each month end. For the year, average the snapshots; adding them counts each person up to 12 times. The employee dimension alone only knows today.",
      lesson: "snapshot-fact",
    },
    {
      id: "region-everywhere",
      source: "Model review",
      situation: "Sales, targets and marketing spend each have their own region list, spelled slightly differently. Comparing them needs manual mapping every month.",
      options: [
        { t: "Map them by hand each month" },
        { t: "Build one region dimension and use it from all three facts", right: true },
        { t: "Report each separately" },
      ],
      why: "A conformed region dimension means sales, targets and spend all group by the same regions, so \"sales against target by region\" just works.",
      lesson: "conformed-dims",
    },
  ],
};

export default GAME;
