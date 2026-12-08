// Pipeline Order: the steps of a data job, shuffled. The player puts them
// in order. Each round lists the orderings that matter (`rules`: step a
// must come before step b, and why); points are the share of rules kept,
// so any order that keeps every rule is right. Made-up systems throughout.

export const ORDER_LESSONS = {
  "order-check-first": {
    game: "pipeline-order",
    title: "Check before you load",
    summary:
      "A file that's empty, half-sent or in the wrong format should be stopped at the door. Once it's loaded and joined into other tables, it's far harder to undo.",
    defend: "Validate row counts, columns and types as the first step after arrival, and stop the job if they fail.",
  },
  "order-dedupe-first": {
    game: "pipeline-order",
    title: "Remove duplicates before joining and totalling",
    summary:
      "A duplicate row joined to other tables multiplies, and a duplicate counted in a total inflates it. Every step after it inherits the error.",
    defend: "De-duplicate on the business key straight after cleaning, before any join or aggregate.",
  },
  "order-local-time": {
    game: "pipeline-order",
    title: "Convert time zones before splitting into days",
    summary:
      "A sale at 2 am in Kuala Lumpur is still the previous day in UTC (8 hours behind). Splitting into days before converting puts every sale between midnight and 8 am on the wrong day.",
    defend: "Convert timestamps to the business's time zone before deriving dates, weeks or months.",
  },
  "order-safe-swap": {
    game: "pipeline-order",
    title: "Build aside, then swap",
    summary:
      "Overwriting the live table first means a failure halfway leaves reports reading a half-built table. Building into a new table, checking it, then swapping keeps the old one serving until the new one is ready.",
    defend: "Write to a staging table, run checks on it, and only then swap it in (and keep the old one until the swap is confirmed).",
  },
  "order-backup-first": {
    game: "pipeline-order",
    title: "Back up before you change history",
    summary:
      "Backfills, deletions and big corrections rewrite data people rely on. Without a copy taken first, a mistake can't be undone.",
    defend: "Take a snapshot of what you're about to change, and confirm it can be restored, before running the change.",
  },
  "order-notify-last": {
    game: "pipeline-order",
    title: "Tell people when it's really done",
    summary:
      "A 'data is ready' message sent before the last checks pass invites people to read numbers that may still change or be rolled back.",
    defend: "Send the ready signal (or trigger the next job) only after the final checks pass.",
  },
};

export const SCENARIOS = [
  {
    id: "daily-sales",
    title: "Nightly sales load",
    situation: "Each night the till system sends a file of the day's sales. It's loaded into the sales table that the morning dashboard reads.",
    steps: [
      { id: "arrive", t: "Receive the file from the till system" },
      { id: "check", t: "Check row count and columns against what's expected" },
      { id: "dedupe", t: "Remove duplicate receipts" },
      { id: "tz", t: "Convert sale times from UTC to Malaysia time" },
      { id: "day", t: "Work out each sale's business date" },
      { id: "swap", t: "Load into the sales table" },
    ],
    start: ["day", "swap", "arrive", "dedupe", "tz", "check"],
    rules: [
      ["arrive", "check", "You can't check a file you haven't received."],
      ["check", "swap", "A bad file has to be stopped before it reaches the dashboard's table."],
      ["dedupe", "swap", "Duplicates loaded into the table inflate the morning's sales."],
      ["tz", "day", "Dates worked out from UTC put every sale between midnight and 8 am Malaysia time on the day before."],
    ],
    lesson: "order-local-time",
  },
  {
    id: "customer-join",
    title: "Customer revenue table",
    situation: "Build a table of revenue per customer from the orders feed and the customer list.",
    steps: [
      { id: "load", t: "Load the orders feed" },
      { id: "dedupe", t: "Remove duplicate orders (same order id)" },
      { id: "join", t: "Join orders to customers" },
      { id: "sum", t: "Total revenue per customer" },
      { id: "check", t: "Check the total matches the finance system" },
    ],
    start: ["load", "join", "sum", "dedupe", "check"],
    rules: [
      ["dedupe", "join", "A duplicate order joined to customers is still a duplicate; joining first just carries it along."],
      ["dedupe", "sum", "Totals built before removing duplicates are too high."],
      ["sum", "check", "The reconciliation checks the finished totals, so it runs after them."],
    ],
    lesson: "order-dedupe-first",
  },
  {
    id: "rebuild-table",
    title: "Rebuild the product table",
    situation: "The product table is rebuilt from scratch every night. Thirty dashboards read it during the day.",
    steps: [
      { id: "build", t: "Build the new product table as products_new" },
      { id: "check", t: "Check products_new: row count, no blank names, prices above zero" },
      { id: "swap", t: "Swap products_new in as products" },
      { id: "notify", t: "Tell the dashboards' refresh job the data is ready" },
      { id: "drop", t: "Delete yesterday's copy" },
    ],
    start: ["notify", "swap", "build", "drop", "check"],
    rules: [
      ["build", "check", "There's nothing to check until it's built."],
      ["check", "swap", "Swapping before checking can put a broken table in front of thirty dashboards."],
      ["swap", "notify", "Dashboards told to refresh before the swap pick up yesterday's data."],
      ["swap", "drop", "Keep yesterday's copy until the new one is live, so you can swap back."],
    ],
    lesson: "order-safe-swap",
  },
  {
    id: "backfill",
    title: "Fix three months of wrong prices",
    situation: "A pricing bug put wrong prices into orders from August to October. You'll recompute those months.",
    steps: [
      { id: "snapshot", t: "Snapshot August to October as they are now" },
      { id: "test", t: "Test that the snapshot can be restored" },
      { id: "fix", t: "Recompute August to October with the fixed prices" },
      { id: "compare", t: "Compare the new totals with finance's figures" },
      { id: "announce", t: "Tell report owners the months have been corrected" },
    ],
    start: ["fix", "compare", "announce", "snapshot", "test"],
    rules: [
      ["snapshot", "fix", "Once the months are overwritten, there's no going back without the snapshot."],
      ["test", "fix", "A backup you haven't tried to restore may not work when you need it."],
      ["fix", "compare", "Compare the corrected numbers, not the old ones."],
      ["compare", "announce", "Only announce the correction once it's confirmed right."],
    ],
    lesson: "order-backup-first",
  },
  {
    id: "partner-file",
    title: "Partner stock file",
    situation: "A supplier uploads a stock file every morning. It updates the stock table that the online shop reads to show what's available.",
    steps: [
      { id: "fetch", t: "Download the supplier's file" },
      { id: "validate", t: "Check it has every expected column and at least 90% of yesterday's row count" },
      { id: "map", t: "Map the supplier's product codes to ours" },
      { id: "stage", t: "Write the result to a staging table" },
      { id: "swap", t: "Swap the staging table into the live stock table" },
      { id: "ready", t: "Tell the shop to refresh stock" },
    ],
    start: ["fetch", "map", "stage", "swap", "ready", "validate"],
    rules: [
      ["validate", "map", "A file with missing columns or half its rows should stop before any work is done on it."],
      ["validate", "swap", "Without the check, an empty file would show every product as out of stock."],
      ["stage", "swap", "Stage first, so a failure leaves the live table untouched."],
      ["swap", "ready", "The shop should refresh after the new stock is live."],
    ],
    lesson: "order-check-first",
  },
  {
    id: "monthly-report",
    title: "Month-end management pack",
    situation: "On the first working day, the team produces the management pack from the closed month's data.",
    steps: [
      { id: "wait", t: "Wait for finance to confirm the month is closed" },
      { id: "extract", t: "Extract the month's transactions" },
      { id: "recon", t: "Reconcile totals with the general ledger" },
      { id: "build", t: "Build the pack's charts and tables" },
      { id: "send", t: "Email the pack to management" },
    ],
    start: ["extract", "build", "send", "wait", "recon"],
    rules: [
      ["wait", "extract", "Before the close, late journals can still change the month's numbers."],
      ["extract", "recon", "Reconcile the data you actually extracted."],
      ["recon", "send", "Management decides on these numbers: they go out only after they tie to the ledger."],
      ["build", "send", "Build the pack before sending it."],
    ],
    lesson: "order-notify-last",
  },
  {
    id: "events-hourly",
    title: "Hourly app events",
    situation: "App events arrive every hour, sometimes twice when the sender retries. They feed an hourly active-users chart in local time.",
    steps: [
      { id: "land", t: "Land the hour's events" },
      { id: "dedupe", t: "Drop events already received (same event id)" },
      { id: "tz", t: "Convert event times to Malaysia time" },
      { id: "hour", t: "Count active users per local hour" },
      { id: "publish", t: "Publish to the chart" },
    ],
    start: ["land", "hour", "tz", "publish", "dedupe"],
    rules: [
      ["dedupe", "hour", "Retried batches would count the same users twice."],
      ["tz", "hour", "Counting by UTC hour shifts every bar eight hours from what the chart's label says."],
      ["hour", "publish", "Publish the finished counts."],
    ],
    lesson: "order-local-time",
  },
  {
    id: "delete-request",
    title: "A customer asks to be deleted",
    situation: "A customer has asked for their personal data to be erased under the company's privacy policy.",
    steps: [
      { id: "verify", t: "Confirm the request really comes from the customer" },
      { id: "find", t: "Find every table that holds their data" },
      { id: "legal", t: "Check what must be kept by law (e.g. invoices)" },
      { id: "erase", t: "Erase or anonymise the rest" },
      { id: "confirm", t: "Confirm to the customer it's done" },
    ],
    start: ["find", "erase", "confirm", "verify", "legal"],
    rules: [
      ["verify", "erase", "Erasing on an unverified request lets anyone delete someone else's account."],
      ["find", "erase", "Erase everything at once: missing a table means data left behind."],
      ["legal", "erase", "Invoices may have to be kept for years; check before deleting them."],
      ["erase", "confirm", "Confirm only once it's actually done."],
    ],
    lesson: "order-check-first",
  },
];
