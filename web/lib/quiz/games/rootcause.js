// Data quality: a number looks wrong. Find where it went wrong,
// fix it at the source, size the damage and stop it happening again.

const GAME = {
  slug: "root-cause",
  name: "Root Cause",
  pillar: "quality",
  blurb:
    "A report looks wrong and everyone has a theory. Trace the problem back step by step, fix it where it started, and make sure it can't quietly happen again.",
  intro:
    "When a number looks wrong, the quick fix is to patch the report. The lasting fix is to find the step where the data first went wrong, fix it there, work out what else it touched, and add a check so you hear about it next time before anyone else does. Each round is a data problem. Pick the next step a good investigator would take.",
  how: [
    "Each round: a data problem and what's known so far.",
    "Pick the next step, or the cause the evidence points to.",
    "100 points for the right call. The reveal explains the reasoning.",
  ],
  question: "What's the best next step?",
  lessons: {
    "trace-upstream": {
      title: "Walk the data back one step at a time",
      summary:
        "Compare the number at each stage (report, model, staging, raw, source). The problem started at the first stage where the number is wrong.",
      defend: "Check the same figure at each layer, from the report back to the source, and stop at the first one that disagrees.",
    },
    "what-changed": {
      title: "Ask what changed",
      summary:
        "Data that was right yesterday and wrong today usually follows a change: a code release, a new source, a config edit, a new product or a holiday. Lining the problem up with the change log finds most causes quickly.",
      defend: "Note exactly when the numbers changed and check every deploy, config change and upstream announcement around that time.",
    },
    "fix-where-it-broke": {
      title: "Fix it where it started",
      summary:
        "Patching a report hides the problem from one place while every other report and model still gets the bad data. Fixing the step that broke it fixes everything downstream.",
      defend: "Fix the step that introduced the error, then rerun or backfill everything after it.",
    },
    "scope-impact": {
      title: "Work out what else it touched",
      summary:
        "A bad table rarely feeds only one report. Before closing an incident, find every report, model and export that read the bad data during the affected period.",
      defend: "Use lineage to list everything downstream, and tell the owners which dates were affected.",
    },
    "prevent-repeat": {
      title: "Add a check so it can't recur quietly",
      summary:
        "A fix without a check means the next occurrence is found the same way: by a user. A test at the step that broke catches it first.",
      defend: "After every incident, add a check at the point of failure that would have caught it, and alert the owning team.",
    },
    "real-change": {
      title: "Sometimes the data is right",
      summary:
        "Not every surprising number is a bug. A promotion, a holiday, a lost customer or a new price can move numbers for real. Confirm with a source outside the pipeline before 'fixing' it.",
      defend: "Check the number against an independent source (the bank, the operations team, the source system's own screen) before calling it an error.",
    },
  },
  scenarios: [
    {
      id: "layer-compare",
      source: "Sales report looks low",
      situation:
        "The sales dashboard shows RM1.62m for last week. Finance says it should be about RM1.80m. You check the same week at each layer:",
      table: {
        columns: ["layer", "last week's sales"],
        rows: [
          ["Source system (POS)", "RM1.80m"],
          ["Raw landing table", "RM1.80m"],
          ["Cleaned staging table", "RM1.62m"],
          ["Sales model", "RM1.62m"],
          ["Dashboard", "RM1.62m"],
        ],
      },
      options: [
        { t: "The dashboard's filters" },
        { t: "The step that builds the staging table from raw", right: true },
        { t: "The POS system" },
      ],
      why: "Source and raw agree at RM1.80m; staging is the first layer that's wrong, so the RM0.18m (10%) was lost in the cleaning step. Everything after it just carries the error forward. Look at that step's filters and joins.",
      lesson: "trace-upstream",
    },
    {
      id: "release-day",
      source: "Customer count dropped",
      situation:
        "Active customers fell 15% starting Wednesday. Sales and website traffic look normal. Wednesday morning, a new version of the customer pipeline was released.",
      options: [
        { t: "Investigate customer churn with the marketing team" },
        { t: "Wait a week to see whether it recovers" },
        { t: "Diff the new pipeline release against the old one, starting with how 'active' is calculated", right: true },
      ],
      why: "A 15% drop in customers with normal sales and traffic, starting the day of a pipeline release, points at the release, not at customers. Comparing the two versions (or rerunning last Tuesday on both) usually shows the change at once.",
      lesson: "what-changed",
    },
    {
      id: "patch-report",
      source: "Duplicate orders",
      situation:
        "The orders model has had duplicate rows since a join was changed. An analyst proposes adding DISTINCT to the revenue dashboard's query. Five other dashboards and a forecasting model read the same orders model.",
      options: [
        { t: "Add DISTINCT to the revenue dashboard" },
        { t: "Fix the join in the orders model, rebuild it, and check the five dashboards and the forecast", right: true },
        { t: "Add DISTINCT to all six dashboards" },
      ],
      why: "Patching one dashboard leaves five others and the forecast double-counting. Patching all six still feeds the forecast bad rows, and every new report would need it too. Fix the join where duplicates are created, and everything downstream is right after a rebuild.",
      lesson: "fix-where-it-broke",
    },
    {
      id: "blast-radius",
      source: "Incident follow-up",
      situation:
        "A currency conversion table had last year's rates for nine days, from 3 to 11 November. It's fixed and reloaded. The team wants to close the incident.",
      options: [
        { t: "Find everything that read the rates during those nine days (reports, exports, invoices) and tell their owners", right: true },
        { t: "Close it: the table is right now" },
        { t: "Reload the table again to be sure" },
      ],
      why: "Reports refreshed since the fix are right, but anything produced from 3 to 11 November (a board pack, a partner export, invoices) may have used wrong rates and won't fix itself. Lineage lists them; their owners decide what to reissue.",
      lesson: "scope-impact",
    },
    {
      id: "add-test",
      source: "Second time this year",
      situation:
        "A supplier feed arrived empty overnight and the stock report showed zero inventory until a store manager complained at 10 AM. It happened in March too. The feed is now reloaded.",
      options: [
        { t: "Ask store managers to report it faster" },
        { t: "Add a check that stops the load and alerts the data team when the feed has far fewer rows than usual", right: true },
        { t: "Reload the feed twice every night" },
      ],
      why: "Twice now a user found the problem hours late. A row-count check on arrival (for example, under half of the last 7 days' average) stops the empty load before it reaches the report and tells the team at once.",
      lesson: "prevent-repeat",
    },
    {
      id: "real-drop",
      source: "Branch revenue fell",
      situation:
        "One branch's revenue fell 40% last week, and its manager is sure the data is wrong. Every pipeline check passed and other branches look normal.",
      options: [
        { t: "Rebuild the whole pipeline" },
        { t: "Override the branch's numbers with last month's average" },
        { t: "Compare with the branch's own till records and ask operations what happened there", right: true },
      ],
      why: "Checks passed and nothing else moved, so a real-world cause is likely: the branch may have closed for renovation, lost power or had a till fault. The till's own totals settle it. Overriding numbers would hide a real problem.",
      lesson: "real-change",
    },
    {
      id: "holiday",
      source: "Morning alert",
      situation:
        "The volume check flagged that today's online orders were 55% below the usual Monday. Today is a public holiday, and the same day last year was down 50%.",
      options: [
        { t: "It's probably real: compare with last year's holiday and confirm with the online team", right: true },
        { t: "Reload the orders feed" },
        { t: "Turn off the volume check" },
      ],
      why: "A holiday that fell 50% last year makes a 55% fall today unsurprising. Confirm quickly, then teach the check about holidays (compare with the same holiday last year) so it doesn't cry wolf every year. Turning it off loses real alerts.",
      lesson: "real-change",
    },
    {
      id: "mapping-change",
      source: "Category totals shifted",
      situation:
        "Total sales are unchanged, but 'Home' fell RM300k and 'Garden' rose RM300k this month. Pipelines and sources are unchanged.",
      options: [
        { t: "Garden had a great month" },
        { t: "Check whether the product-to-category mapping was edited this month", right: true },
        { t: "The totals check is wrong" },
      ],
      why: "Money moved between two categories with the total unchanged and no pipeline changes: the classic sign of a reference data change, such as products moved from Home to Garden in the mapping. Someone may have done it on purpose; either way, past months may now be inconsistent.",
      lesson: "what-changed",
    },
    {
      id: "upstream-of-staging",
      source: "Missing customers",
      situation:
        "1,200 new customers from last week are missing from the CRM model. You find they're also missing from the raw landing table, but they're in the source app's database.",
      options: [
        { t: "The extract or load from the app to the landing table", right: true },
        { t: "The CRM model's joins" },
        { t: "The source app's database" },
      ],
      why: "The source has them and raw doesn't, so they were lost between the two: the extract (for example, a filter on an updated_at column that new rows don't set) or the load. The CRM model never saw them, so its joins aren't the cause.",
      lesson: "trace-upstream",
    },
    {
      id: "manual-fix",
      source: "Monthly close",
      situation:
        "Every month an analyst manually corrects 30 mis-coded transactions in the finance report before it goes out. It takes half a day and the same kinds of errors come back.",
      options: [
        { t: "Find out where the codes are assigned and fix the rule or form that produces them", right: true },
        { t: "Hire another analyst to share the work" },
        { t: "Write a script that applies the same manual corrections" },
      ],
      why: "Recurring manual corrections are a symptom of a broken step upstream, such as a default code on an entry form or a missing mapping. Fixing that stops the errors being made. A script automates the patch, so every other report still sees the wrong codes.",
      lesson: "fix-where-it-broke",
    },
    {
      id: "after-fix-check",
      source: "Incident closed?",
      situation:
        "A time-zone bug put late-night orders on the wrong day for three weeks. The pipeline is fixed and the three weeks reloaded. What's left?",
      options: [
        { t: "Nothing: it's fixed and reloaded" },
        { t: "Add a test that compares each day's order total with the source system's day total, and alert on a mismatch", right: true },
        { t: "Ask users to check dates themselves" },
      ],
      why: "Time-zone bugs come back with every new source and every daylight-saving change. A daily reconciliation against the source's own day totals catches the next one the morning it happens.",
      lesson: "prevent-repeat",
    },
  ],
};

export default GAME;
