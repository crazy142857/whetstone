// Data quality: for each thing that went wrong, pick the automated data
// check that would have caught it before anyone saw the dashboard.

const GAME = {
  slug: "which-check",
  name: "Which Check?",
  pillar: "quality",
  blurb:
    "Orders loaded twice, a feed stuck on Tuesday, a new region code nobody mapped, negative quantities. For each incident, pick the one automated check that would have caught it first.",
  intro:
    "Most bad-data incidents could have been caught by a simple automated check that runs after every load: is the key unique, is the data fresh, is today's volume normal, does every code exist in its lookup? Each round is a real incident. Pick the check that would have caught it before anyone opened a dashboard.",
  how: [
    "Each round: something went wrong with the data.",
    "Pick the check that would have caught it, most directly.",
    "100 points for the best pick. The reveal says why the others would have missed it.",
  ],
  question: "Which check would have caught it?",
  lessons: {
    "check-unique": {
      title: "Uniqueness: one row per key",
      summary:
        "Duplicate rows inflate every total. A table whose key (order ID, order ID plus line number, customer plus day) should be unique can be checked for that in a single query.",
      defend: "For each table, write down its key and test that no key appears twice after every load.",
    },
    "check-fresh": {
      title: "Freshness: is the data current?",
      summary:
        "A feed that stops updating doesn't fail; the dashboard just keeps showing old numbers, looking fine. Nobody notices until someone asks why sales are flat.",
      defend: "Check the newest timestamp in each table against how often it should update, and alert when it's too old.",
    },
    "check-volume": {
      title: "Volume: is today's row count normal?",
      summary:
        "Half a file, an empty extract or a filter bug loads far fewer rows than usual, while every row that did load is valid. Only the count gives it away.",
      defend: "Compare each load's row count with the same weekday's normal range, and alert when it falls well outside it.",
    },
    "check-reference": {
      title: "Referential: every code has a match",
      summary:
        "A new product, region or customer code that isn't in its lookup table drops out of every report that joins to it. The rows exist; they just vanish from totals.",
      defend: "Test that every foreign key in a fact table exists in its lookup, and send unmatched codes to someone who can add them.",
    },
    "check-values": {
      title: "Values: allowed sets and sensible ranges",
      summary:
        "Negative quantities, discounts over 100%, a status nobody defined, dates in 1970: each row is well-formed but the value is impossible.",
      defend: "Define allowed values and ranges for key columns and test them on every load.",
    },
    "check-reconcile": {
      title: "Reconcile to the source",
      summary:
        "A transformation can be wrong in ways no single-table check sees: a currency applied twice, a filter that drops refunds. Comparing a total with the source system's own total catches it.",
      defend: "Reconcile key totals (revenue, order counts) with the source system daily, within a small tolerance.",
    },
  },
  scenarios: [
    {
      id: "double-load",
      source: "Incident",
      situation: "A retry loaded Monday's orders twice. Revenue showed double for Monday until a manager queried it on Wednesday.",
      options: [
        { t: "Order ID must be unique in the orders table", right: true },
        { t: "Order amount must not be blank" },
        { t: "The table must have been updated in the last day" },
      ],
      why: "Every Monday order ID appeared twice, which a uniqueness test on order ID fails at once. The amounts were valid and the data was fresh, so the other checks pass.",
      lesson: "check-unique",
    },
    {
      id: "stale-feed",
      source: "Incident",
      situation: "The e-commerce feed stopped updating on Tuesday after a password change. The dashboard showed Tuesday's numbers as \"today\" until Friday.",
      options: [
        { t: "Order ID must be unique" },
        { t: "Revenue must be positive" },
        { t: "The newest order is no more than a few hours old", right: true },
      ],
      why: "No bad rows were loaded; there were just no new ones. Only a freshness check (newest timestamp against the expected schedule) notices data that silently stops arriving.",
      lesson: "check-fresh",
    },
    {
      id: "half-file",
      source: "Incident",
      situation: "A network drop cut the nightly sales file in half. 18,000 valid rows loaded instead of about 36,000, and the morning report showed a terrible day.",
      options: [
        { t: "Every row's store code exists in the stores table" },
        { t: "Today's row count is within the normal range for this weekday", right: true },
        { t: "Sale amounts are between 0 and 100,000" },
      ],
      why: "All 18,000 rows were valid, so value and reference checks pass. Only the count, half of a normal weekday, gives it away.",
      lesson: "check-volume",
    },
    {
      id: "new-region",
      source: "Incident",
      situation: "Sales added a new region code, \"EMY\" for East Malaysia, in the CRM. Its sales disappeared from every regional report, which joined to the regions table.",
      options: [
        { t: "Region codes in sales all exist in the regions table", right: true },
        { t: "Sales row count is normal" },
        { t: "Region code must not be blank" },
      ],
      why: "EMY rows loaded fine but found no match in regions, so every join dropped them. A referential check lists unmatched codes the day they appear, and someone adds EMY.",
      lesson: "check-reference",
    },
    {
      id: "negative-qty",
      source: "Incident",
      situation: "A till bug recorded some sales with negative quantities, so units sold for a product line went down on its best day.",
      options: [
        { t: "Sale ID must be unique" },
        { t: "The sales table was updated today" },
        { t: "Every row's product exists in the products table" },
        { t: "Quantity on a sale must be at least 1", right: true },
      ],
      why: "The rows were fresh, unique and had valid products; only the value was impossible. A range check on quantity (returns are recorded separately) flags them.",
      lesson: "check-values",
    },
    {
      id: "fx-twice",
      source: "Incident",
      situation: "A change in the pipeline converted Singapore sales from SGD to MYR twice. Every row looked plausible; Singapore revenue was about 3.4 times too high.",
      options: [
        { t: "Revenue in the warehouse matches the source system's daily total, within 0.5%", right: true },
        { t: "Revenue must be positive" },
        { t: "Currency code is one of MYR, SGD, USD" },
      ],
      why: "Each converted amount was positive and the currency code was valid, so value checks pass. Comparing the day's total with the source system's (or finance's) total shows it immediately.",
      lesson: "check-reconcile",
    },
    {
      id: "unknown-status",
      source: "Incident",
      situation: "The order system added a status \"PART_SHIPPED\". The \"open orders\" report counted only PENDING and PROCESSING, so part-shipped orders vanished from it.",
      options: [
        { t: "Order count is within the normal range" },
        { t: "Order status is one of the known values", right: true },
        { t: "The orders table was updated today" },
      ],
      why: "A small share of orders moved to a new status, too few to move the total count. An allowed-values check on status flags the new value the first day it appears, so the report's logic gets updated.",
      lesson: "check-values",
    },
    {
      id: "dup-customer-day",
      source: "Incident",
      situation: "The daily customer snapshot table should have one row per customer per day. A join bug added a second row for customers with two addresses, and the active-customer count rose 12%.",
      options: [
        { t: "Customer ID must not be blank" },
        { t: "Snapshot row count is normal" },
        { t: "Customer ID plus snapshot date must be unique", right: true },
      ],
      why: "The table's key is customer plus day, and the bug broke it. A 12% rise might still sit inside a loose volume range; the uniqueness test fails on the first duplicate.",
      lesson: "check-unique",
    },
    {
      id: "weekend-empty",
      source: "Incident",
      situation: "An expired token made Sunday's web analytics extract return zero rows. The job reported success.",
      options: [
        { t: "Sessions must have a positive duration" },
        { t: "Every session's page exists in the pages table" },
        { t: "Sunday's session count is above the usual minimum for a Sunday", right: true },
      ],
      why: "Zero rows means value and reference checks have nothing to fail on. A volume check against the normal range for that weekday catches an empty or tiny load.",
      lesson: "check-volume",
    },
    {
      id: "refunds-dropped",
      source: "Incident",
      situation: "A filter meant to remove test orders also removed refunds, so net revenue in the warehouse was higher than in the accounting system for two months.",
      options: [
        { t: "Order ID must be unique" },
        { t: "Net revenue reconciles to the accounting system's monthly figure", right: true },
        { t: "Refund amount must be negative" },
      ],
      why: "The rows that remained were all valid. Only a comparison with an independent total (accounting's net revenue) shows something went missing in the transformation.",
      lesson: "check-reconcile",
    },
    {
      id: "product-missing",
      source: "Incident",
      situation: "A product was launched before it was set up in the product master. Its sales were left out of the category report for three weeks.",
      options: [
        { t: "Every product code in sales exists in the product master", right: true },
        { t: "Sales row count is normal" },
        { t: "Product code is not blank" },
      ],
      why: "The new product's sales had a code, just one the product master didn't know yet. A referential check lists it on the first day, which is a prompt to finish the product setup.",
      lesson: "check-reference",
    },
    {
      id: "frozen-fx",
      source: "Incident",
      situation: "The daily exchange-rate feed stopped updating. For three weeks every conversion used the same old rate.",
      options: [
        { t: "Exchange rates are between 0.1 and 10" },
        { t: "The newest exchange rate is from today or yesterday", right: true },
        { t: "Currency pair must be unique per day" },
      ],
      why: "The old rate was still in range and the table had no duplicates. Only checking the date of the newest rate catches a feed that has stopped.",
      lesson: "check-fresh",
    },
  ],
};

export default GAME;
