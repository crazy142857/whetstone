// Data engineering: a number on a dashboard is wrong. Each round gives the
// lineage (source -> staging -> model -> report) and a clue; pick the step
// where it went wrong. Made-up company, tables and numbers.

const GAME = {
  slug: "lineage-trace",
  name: "Lineage Trace",
  pillar: "engineering",
  blurb:
    "Revenue on the dashboard is 12% too high. Walk the lineage from source system to report and find the step where the number broke, instead of patching the chart.",
  intro:
    "Every number on a dashboard has a path: a source system, a load, some cleaning, a model, a report. When a number looks wrong, the fastest fix is to walk that path and compare the number at each step until it changes. Each round gives you the path and what each step shows. Find the step that broke it.",
  how: [
    "Each round: a wrong number, its lineage, and the figure at each step.",
    "Pick the step where it first goes wrong.",
    "100 points for the right step. The reveal explains the clue.",
  ],
  question: "Where did the number break?",
  lessons: {
    "trace-compare": {
      title: "Compare the number at every step",
      summary:
        "Count rows and sum the key amount at each stage. The first step where the number differs from the one before is where to look; everything after it just carried the error along.",
      defend: "Reconcile row counts and totals stage by stage, starting from the source, until the number changes.",
    },
    "trace-load": {
      title: "Loads drop and double rows",
      summary:
        "A load that ran twice, stopped halfway or skipped a day changes counts before any logic runs. The source and the raw copy should match exactly.",
      defend: "Check the raw layer against the source system's count for the same period first.",
    },
    "trace-join": {
      title: "Joins multiply and filter",
      summary:
        "A join to a table with duplicate keys multiplies rows; an inner join to an incomplete table silently drops them. Totals change while the code 'works'.",
      defend: "After every join, check the row count and total against the step before.",
    },
    "trace-logic": {
      title: "Business rules live in one step",
      summary:
        "Filters, currency conversion and status rules sit in a particular model. When the counts match but the meaning changed, read that step's rules.",
      defend: "Find the step that applies the rule (excluding cancellations, converting currency) and test it on known cases.",
    },
    "trace-report": {
      title: "Sometimes it's the report",
      summary:
        "When every table is right, the dashboard can still be wrong: a filter left on, a different date field, an average of averages.",
      defend: "If the last table matches the source, check the report's own filters, dates and calculations.",
    },
  },
  scenarios: [
    {
      id: "double-load",
      source: "Orders dashboard shows 2× yesterday's orders",
      situation: "Yesterday's order count at each step.",
      table: {
        columns: ["step", "orders", "revenue (RM)"],
        rows: [["Shop system", "4,210", "612,400"], ["Raw copy", "8,420", "1,224,800"], ["Cleaned orders", "8,420", "1,224,800"], ["Dashboard", "8,420", "1,224,800"]],
      },
      options: [
        { t: "The load into the raw copy (it ran twice)", right: true },
        { t: "The cleaning step" },
        { t: "The dashboard" },
      ],
      why: "The number doubles between the shop system and the raw copy, and stays doubled after. The load ran twice; cleaning and the dashboard just carried it along.",
      lesson: "trace-load",
    },
    {
      id: "half-day",
      source: "Finance: Tuesday sales look low",
      situation: "Tuesday's figures at each step.",
      table: {
        columns: ["step", "rows", "sales (RM)"],
        rows: [["Point of sale", "18,900", "1,840,000"], ["Raw copy", "9,300", "905,000"], ["Daily sales model", "9,300", "905,000"], ["Report", "9,300", "905,000"]],
      },
      options: [
        { t: "The daily sales model" },
        { t: "The report's date filter" },
        { t: "The load: it stopped partway through Tuesday", right: true },
      ],
      why: "Half the rows go missing before any logic runs. A load that stopped early (or started late) is the first thing to check when raw is below source.",
      lesson: "trace-load",
    },
    {
      id: "dup-customers",
      source: "Revenue is 12% too high",
      situation: "Last month at each step.",
      table: {
        columns: ["step", "rows", "revenue (RM)"],
        rows: [["Billing system", "52,000", "3,100,000"], ["Raw invoices", "52,000", "3,100,000"], ["Invoices joined to customers", "58,240", "3,472,000"], ["Revenue report", "58,240", "3,472,000"]],
      },
      options: [
        { t: "The raw load" },
        { t: "The join to customers: some customers appear twice", right: true },
        { t: "The revenue report's formula" },
      ],
      why: "Rows go from 52,000 to 58,240 at the join, and revenue by the same 12%. A customer table with duplicate ids multiplies each of their invoices.",
      lesson: "trace-join",
    },
    {
      id: "inner-drop",
      source: "Sales by region is short",
      situation: "This quarter at each step.",
      table: {
        columns: ["step", "rows", "sales (RM)"],
        rows: [["Orders (raw)", "30,000", "4,500,000"], ["Cleaned orders", "30,000", "4,500,000"], ["Orders joined to stores (inner join)", "27,600", "4,140,000"], ["Regional report", "27,600", "4,140,000"]],
      },
      options: [
        { t: "The join to stores: new stores aren't in the store table yet", right: true },
        { t: "The cleaning step" },
        { t: "The regional report" },
      ],
      why: "8% of orders vanish at the inner join. Orders from stores missing from the store table drop out silently. A left join plus an 'unknown store' check would show them.",
      lesson: "trace-join",
    },
    {
      id: "cancelled-in",
      source: "Bookings look 6% high",
      situation: "Counts match all the way through, but finance's bookings are lower.",
      table: {
        columns: ["step", "rows", "bookings (RM)"],
        rows: [["Booking system", "12,000", "960,000"], ["Raw bookings", "12,000", "960,000"], ["Bookings model", "12,000", "960,000"], ["Dashboard", "12,000", "960,000"]],
        note: "Finance's number: RM 902,400. 720 bookings were cancelled.",
      },
      options: [
        { t: "The raw load" },
        { t: "The dashboard" },
        { t: "The bookings model: it doesn't exclude cancelled bookings", right: true },
      ],
      why: "Nothing is dropped or doubled, but the 720 cancelled bookings (RM 57,600) are still counted. The rule 'exclude cancellations' belongs in the bookings model, and it's missing there.",
      lesson: "trace-logic",
    },
    {
      id: "currency",
      source: "Singapore revenue looks 70% too low",
      situation: "Sales to Singapore this month.",
      table: {
        columns: ["step", "amount", "currency"],
        rows: [["Billing system", "100,000", "SGD"], ["Raw invoices", "100,000", "SGD"], ["Revenue model", "100,000", "labelled MYR"], ["Report", "100,000", "MYR"]],
        note: "At about 3.3 MYR per SGD, it should be about MYR 330,000.",
      },
      options: [
        { t: "The raw load" },
        { t: "The revenue model: it labels SGD amounts as MYR without converting", right: true },
        { t: "The billing system" },
      ],
      why: "The amount stays 100,000 all the way, but the unit changes at the revenue model, which treats SGD as MYR without converting. 100,000 instead of about 330,000 is 70% short. Conversion belongs in that model.",
      lesson: "trace-logic",
    },
    {
      id: "report-filter",
      source: "Dashboard shows 30% fewer leads",
      situation: "This month's leads at each step.",
      table: {
        columns: ["step", "leads"],
        rows: [["CRM", "2,400"], ["Raw leads", "2,400"], ["Leads model", "2,400"], ["Dashboard", "1,680"]],
        note: "The dashboard has a 'Region: Central' filter saved from a meeting.",
      },
      options: [
        { t: "The leads model" },
        { t: "The CRM export" },
        { t: "The dashboard: a saved filter is hiding other regions", right: true },
      ],
      why: "Every table has 2,400. The drop happens only in the dashboard, where a leftover filter shows Central only.",
      lesson: "trace-report",
    },
    {
      id: "avg-of-avg",
      source: "Average order value looks off",
      situation: "Average order value (AOV) at each step.",
      table: {
        columns: ["step", "what it shows"],
        rows: [["Orders model", "AOV RM 85 (total sales ÷ orders)"], ["Report", "AOV RM 112 (average of each store's AOV)"]],
        note: "Small stores have few, large orders.",
      },
      options: [
        { t: "The report: averaging store averages over-weights small stores", right: true },
        { t: "The orders model" },
        { t: "The raw load" },
      ],
      why: "The tables are right (RM 85). The report averages each store's average, so a store with 10 orders counts as much as one with 10,000. Total sales ÷ total orders is the real AOV.",
      lesson: "trace-report",
    },
    {
      id: "where-to-start",
      source: "Monday stand-up",
      situation: "Customer count on the dashboard is 4% lower than the CRM says. Your colleague wants to start by reading the dashboard's SQL.",
      options: [
        { t: "Rewrite the dashboard query" },
        { t: "Compare the customer count at each step from the CRM onwards, and look where it first changes", right: true },
        { t: "Ask the CRM team to fix their number" },
      ],
      why: "Reading SQL can take hours and may be the wrong step. Counting at each step takes minutes and points straight at where the 4% goes.",
      lesson: "trace-compare",
    },
    {
      id: "fix-downstream",
      source: "Analyst",
      situation: "A join is doubling some orders. A colleague proposes adding DISTINCT to the dashboard query to hide the duplicates.",
      options: [
        { t: "Fine: the dashboard number will be right" },
        { t: "Add DISTINCT to every report that uses orders" },
        { t: "Fix the join where the duplicates start, so every report downstream is right", right: true },
      ],
      why: "DISTINCT in one report fixes one report; every other table and report built on that join stays wrong. Fix the step where it broke.",
      lesson: "trace-compare",
    },
  ],
};

export default GAME;
