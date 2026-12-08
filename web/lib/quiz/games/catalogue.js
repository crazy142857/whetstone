// Data governance: four tables with nearly the same name. Use the catalogue
// clues (owner, certification, freshness, lineage, description, usage) to
// pick the one to trust.

const GAME = {
  slug: "catalogue-detective",
  name: "Catalogue Detective",
  pillar: "governance",
  blurb:
    "Search the catalogue for 'customers' and get sales_customers, customers_v2, customers_final and cust_tmp. Read the clues and pick the table you'd stake a board report on.",
  intro:
    "Every warehouse fills up with look-alike tables: copies, experiments, abandoned versions and the one real one. A good data catalogue shows who owns each, when it last refreshed, where it comes from and whether it's certified. Each round is a search result. Pick the table to use.",
  how: [
    "Each round: a question and the catalogue entries that turned up.",
    "Pick the table that should answer it.",
    "100 points for the right pick. The reveal explains which clue mattered.",
  ],
  question: "Which table do you use?",
  lessons: {
    "cat-certified": {
      title: "Prefer the certified, owned table",
      summary:
        "A certified table has a named owner who answers for its definitions and checks. A copy in someone's sandbox has nobody.",
      defend: "Use certified tables for anything official, and ask the owner when the certified one doesn't fit.",
    },
    "cat-fresh": {
      title: "Check when it last refreshed",
      summary:
        "A table that stopped updating months ago looks exactly like a live one. Its last refresh date is the giveaway.",
      defend: "Look at the last refresh time before using a table, and set alerts on the ones you rely on.",
    },
    "cat-definition": {
      title: "Read what the rows mean",
      summary:
        "Two tables called 'revenue' can mean gross or net, booked or paid, including or excluding tax. The description and the grain decide whether it answers your question.",
      defend: "Read the description and the grain (one row per what?) before picking a table, not just its name.",
    },
    "cat-lineage": {
      title: "Follow where it comes from",
      summary:
        "A table built from a spreadsheet someone uploads by hand is only as good as that upload. Lineage shows whether it comes from the system of record.",
      defend: "Prefer tables that trace back to the system of record, and treat manual uploads as a risk.",
    },
    "cat-names": {
      title: "Names like final, v2 and tmp mean nothing",
      summary:
        "customers_final_v2_use_this is a sign that nobody decided which table is real. Version suffixes are history, not trust.",
      defend: "Ignore suffixes. Judge a table by owner, certification, freshness and lineage, and retire the losers.",
    },
  },
  scenarios: [
    {
      id: "customers",
      source: "Board report: active customers by region",
      situation: "Your search for 'customers' returns:",
      table: {
        columns: ["table", "owner", "certified", "last refresh", "built from"],
        rows: [
          ["customers_final", "(none)", "No", "2026-06-14", "CRM export"],
          ["dim_customer", "Data platform team", "Yes", "Today 06:10", "CRM"],
          ["cust_tmp_ivy", "Ivy (analyst)", "No", "Today 09:42", "dim_customer"],
          ["customers_v2", "(none)", "No", "2025-11-02", "CRM export"],
        ],
      },
      options: [
        { t: "customers_final" },
        { t: "dim_customer", right: true },
        { t: "cust_tmp_ivy" },
        { t: "customers_v2" },
      ],
      why: "dim_customer is certified, owned and refreshed this morning from the CRM. 'final' and 'v2' are ownerless and months old; Ivy's table is a fresh personal copy with whatever she changed in it.",
      lesson: "cat-certified",
    },
    {
      id: "stale",
      source: "Weekly stock report",
      situation: "Both look official. Today is 8 December.",
      table: {
        columns: ["table", "owner", "certified", "last refresh"],
        rows: [
          ["inventory_daily", "Supply chain data", "Yes", "2026-09-30"],
          ["inventory_snapshot", "Supply chain data", "Yes", "Today 05:00"],
        ],
      },
      options: [
        { t: "inventory_daily: the name says daily" },
        { t: "inventory_snapshot: it refreshed this morning", right: true },
        { t: "Either: both are certified" },
      ],
      why: "inventory_daily hasn't refreshed since 30 September despite its name: probably replaced and never retired. A stock report on it would be over two months out of date.",
      lesson: "cat-fresh",
    },
    {
      id: "net-gross",
      source: "Finance question: revenue after refunds, last quarter",
      situation: "Two certified tables, same owner:",
      table: {
        columns: ["table", "description", "grain"],
        rows: [
          ["fct_sales", "Gross sales at order time, including tax", "one row per order line"],
          ["fct_revenue", "Recognised revenue net of refunds and tax", "one row per invoice"],
        ],
      },
      options: [
        { t: "fct_sales: it has more detail" },
        { t: "Either: they're both certified" },
        { t: "fct_revenue", right: true },
      ],
      why: "The question is revenue after refunds. fct_sales is gross and includes tax; fct_revenue is net of both. Both tables are fine, for different questions.",
      lesson: "cat-definition",
    },
    {
      id: "manual-upload",
      source: "Sales targets for the dashboard",
      situation: "You need this year's sales targets by region.",
      table: {
        columns: ["table", "owner", "built from", "last refresh"],
        rows: [
          ["targets_2026", "(none)", "Excel uploaded by hand", "2026-02-03"],
          ["plan_targets", "Finance planning", "Planning system", "Weekly, last Monday"],
        ],
      },
      options: [
        { t: "targets_2026: it's named for this year" },
        { t: "plan_targets: owned, from the planning system, kept up to date", right: true },
        { t: "Ask someone to upload a new Excel" },
      ],
      why: "Targets were revised mid-year in the planning system; the hand-uploaded February spreadsheet never saw the change. Lineage to the system of record beats a convenient name.",
      lesson: "cat-lineage",
    },
    {
      id: "use-this",
      source: "Churn analysis",
      situation: "Four candidates for subscription history:",
      table: {
        columns: ["table", "owner", "certified", "last refresh", "queries last 30 days"],
        rows: [
          ["subs_final_v3", "(none)", "No", "2026-03-10", "2"],
          ["subs_USE_THIS", "(none)", "No", "2026-07-21", "5"],
          ["fct_subscription_events", "Billing data team", "Yes", "Today 04:30", "1,840"],
          ["subs_new", "(none)", "No", "2026-10-01", "0"],
        ],
      },
      options: [
        { t: "subs_USE_THIS" },
        { t: "subs_final_v3" },
        { t: "subs_new" },
        { t: "fct_subscription_events", right: true },
      ],
      why: "Names that shout 'final' or 'USE_THIS' are signs of past confusion, not trust. The billing team's certified, fresh, heavily used table is the real one. The others should be retired.",
      lesson: "cat-names",
    },
    {
      id: "grain",
      source: "How many customers bought in November?",
      situation: "Two certified tables from the same team:",
      table: {
        columns: ["table", "description", "grain"],
        rows: [
          ["fct_orders", "All orders, any status", "one row per order"],
          ["agg_customer_month", "Paid purchase totals", "one row per customer per month"],
        ],
      },
      options: [
        { t: "fct_orders, counting rows" },
        { t: "agg_customer_month, counting November rows", right: true },
        { t: "fct_orders, summing amounts" },
      ],
      why: "agg_customer_month already has one row per customer per month of paid purchases, so counting November rows answers the question. Counting fct_orders rows counts orders (including unpaid ones), not customers.",
      lesson: "cat-definition",
    },
    {
      id: "personal-copy",
      source: "Monthly KPI pack",
      situation: "A colleague says, 'Use my table, I fixed some issues in it.'",
      table: {
        columns: ["table", "owner", "certified", "last refresh", "built from"],
        rows: [
          ["kpi_monthly", "BI team", "Yes", "1 Dec", "fct_revenue, dim_customer"],
          ["kpi_monthly_raj_fixed", "Raj (analyst)", "No", "1 Dec", "kpi_monthly + manual edits"],
        ],
      },
      options: [
        { t: "Raj's table: it has the fixes" },
        { t: "kpi_monthly, and ask Raj to report the issues to the BI team so they're fixed for everyone", right: true },
        { t: "Average the two" },
      ],
      why: "Manual fixes in a personal copy help one report and leave everyone else wrong, with nobody answerable. The certified table plus a reported issue gets the fix to every user.",
      lesson: "cat-certified",
    },
    {
      id: "stopped-feed",
      source: "Website traffic trend",
      situation: "You want the last 12 months of web sessions.",
      table: {
        columns: ["table", "owner", "certified", "last refresh", "note"],
        rows: [
          ["web_sessions", "Digital team", "Yes", "2026-08-19", "Source: old analytics tool"],
          ["web_sessions_ga", "Digital team", "Yes", "Today 03:00", "Source: new analytics tool, from 2026-08-01"],
        ],
      },
      options: [
        { t: "web_sessions only" },
        { t: "web_sessions_ga only" },
        { t: "web_sessions up to end of July, then web_sessions_ga, checking the overlapping weeks agree", right: true },
      ],
      why: "The old feed stopped in August and the new one starts in August. Neither covers 12 months alone. Stitch them, and compare the overlap (1 to 19 August) because two tools rarely count sessions the same way.",
      lesson: "cat-fresh",
    },
    {
      id: "sandbox",
      source: "Regulatory return",
      situation: "You need loan balances for the central bank return.",
      table: {
        columns: ["table", "schema", "owner", "built from"],
        rows: [
          ["loan_balances", "sandbox_mei", "Mei", "copy of core banking extract, edited"],
          ["loan_balances", "finance_certified", "Finance data", "core banking system"],
        ],
      },
      options: [
        { t: "finance_certified.loan_balances", right: true },
        { t: "sandbox_mei.loan_balances: same name, same data" },
        { t: "Either: the names match" },
      ],
      why: "Same name, very different trust. A regulatory return must come from the certified table that traces to core banking, never an edited copy in a sandbox.",
      lesson: "cat-lineage",
    },
    {
      id: "deprecated",
      source: "Product catalogue for a new dashboard",
      situation: "Two entries:",
      table: {
        columns: ["table", "owner", "status", "last refresh"],
        rows: [
          ["products", "Merchandising data", "Deprecated: use dim_product (removal 31 Jan)", "Today 06:00"],
          ["dim_product", "Merchandising data", "Certified", "Today 06:00"],
        ],
      },
      options: [
        { t: "products: it's still refreshing" },
        { t: "dim_product", right: true },
        { t: "Both, joined together" },
      ],
      why: "products still refreshes but is marked for removal on 31 January. A new dashboard built on it would break then. Use dim_product.",
      lesson: "cat-names",
    },
  ],
};

export default GAME;
