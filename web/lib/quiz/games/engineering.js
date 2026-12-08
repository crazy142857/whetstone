// Data engineering: pipelines meeting real life. Reruns, late data, schema
// changes, time zones and silent failures. Made-up company and systems.

const GAME = {
  slug: "pipeline",
  name: "Pipeline Rescue",
  pillar: "engineering",
  blurb:
    "The nightly load ran twice. A column got renamed upstream. Yesterday's sales are missing Sabah. Pick the fix that keeps the pipeline right tomorrow too, not just this morning.",
  intro:
    "Pipelines rarely fail loudly. They run twice and double the numbers, skip late data, read a renamed column as empty, or shift a day at midnight. Each round is a pipeline problem from a normal week. Find the fix that holds.",
  how: [
    "Each round: something went wrong (or is about to) in a data pipeline.",
    "Pick the fix that stops it happening again, not only the quick patch.",
    "100 points for the best call. The reveal says why the others fall short.",
  ],
  question: "What's the best fix?",
  lessons: {
    idempotent: {
      title: "Safe to run twice",
      summary:
        "Jobs get retried, rerun and run twice by accident. A load that appends every time doubles the data on a rerun; one that replaces or merges by key gives the same result however often it runs.",
      defend: "Make loads idempotent: overwrite the partition for the day, or merge on a key, so a rerun gives the same answer.",
    },
    "late-data": {
      title: "Data arrives late",
      summary:
        "Branches upload late, devices sync offline, partners resend files. A pipeline that only looks at \"today's new rows\" quietly misses anything that turns up after its window.",
      defend: "Reprocess a trailing window (say the last 3 days) on each run, and load by the event's date, not the arrival time.",
    },
    "schema-drift": {
      title: "Schemas change under you",
      summary:
        "Upstream teams rename, add and retype columns. A pipeline that reads by position or fills missing columns with nulls carries on \"successfully\", with wrong data.",
      defend: "Check the incoming schema against what you expect, fail loudly on a change, and agree a contract with the source team.",
    },
    "time-zones": {
      title: "Store time in UTC, report in local time",
      summary:
        "Mixing time zones moves sales across midnight: a 1 am Malaysia order is the previous day in UTC. Daily totals then disagree between systems.",
      defend: "Store timestamps in UTC with the zone known, and convert to the business's local time only when grouping by day for reports.",
    },
    "silent-failure": {
      title: "Check the data, not just the job",
      summary:
        "\"Succeeded\" only means the job didn't crash. It can still load zero rows, half a file, or all nulls. Without checks on the data itself, people find out from a wrong dashboard.",
      defend: "Add checks on what was loaded (row counts against normal, freshness, nulls in key columns) and alert when they fail.",
    },
    backfill: {
      title: "Fix history deliberately",
      summary:
        "When logic changes, past data is still on the old logic. Changing the code without backfilling leaves a break in every trend line; backfilling without care can overload sources or overwrite good data.",
      defend: "When logic changes, decide explicitly: backfill history in safe chunks, or mark the change date on reports.",
    },
    "dont-fix-downstream": {
      title: "Fix the pipeline, not the dashboard",
      summary:
        "Patching a wrong number in the report layer hides the bug from every other user of the same table, and the patch breaks silently when the data changes.",
      defend: "Fix the transform that produced the wrong value, add a test that would have caught it, and let reports pick it up.",
    },
  },
  scenarios: [
    {
      id: "double-run",
      source: "Morning alert",
      situation:
        "The nightly sales load timed out at 2 am and the scheduler retried it. Both attempts finished, and yesterday's revenue on the dashboard is exactly double.",
      facts: ["The job inserts yesterday's orders into the sales table."],
      options: [
        { t: "Delete the duplicate rows and turn off automatic retries" },
        { t: "Change the load to replace yesterday's rows, so any rerun gives the same result", right: true },
        { t: "Add a note on the dashboard when a retry happened" },
      ],
      why: "Retries are normal and useful; the problem is that the load appends. If it replaces the day's partition (or merges on order ID), a retry or a manual rerun can never double anything. Turning retries off just swaps doubled data for missing data.",
      lesson: "idempotent",
    },
    {
      id: "late-branch",
      source: "Regional manager",
      situation:
        "Sabah branch uploads its sales file at 11 am the next day because of a slow link. The pipeline runs at 6 am and only loads files that arrived since the last run, under the arrival date.",
      options: [
        { t: "Move the pipeline to noon" },
        { t: "Ask Sabah to upload before 6 am" },
        { t: "Load each row under its sale date, and reprocess the last three days on every run", right: true },
      ],
      why: "Moving the schedule just waits for the next late branch, and asking people to be on time doesn't survive a bad network day. Loading by sale date and reprocessing a trailing window catches late files whenever they come.",
      lesson: "late-data",
    },
    {
      id: "renamed-column",
      source: "Finance question",
      situation:
        "Since Tuesday, discount is zero on every order. The source team renamed discount_amt to discount_value. The pipeline maps missing columns to zero and kept reporting success.",
      options: [
        { t: "Rename the column in the pipeline and backfill since Tuesday" },
        { t: "Rename it, backfill, and make the pipeline fail when an expected column is missing", right: true },
        { t: "Ask the source team to rename it back" },
      ],
      why: "Renaming fixes this one; the next rename will do the same thing silently. The real bug is defaulting a missing column to zero. Fail loudly on an unexpected schema (and agree change notice with the source team), then backfill.",
      lesson: "schema-drift",
    },
    {
      id: "midnight-sales",
      source: "Reconciliation",
      situation:
        "The warehouse's daily sales never match the till system's daily totals. The difference is always orders between midnight and 8 am Malaysia time.",
      facts: ["The warehouse stores order times in UTC and groups by the UTC date."],
      options: [
        { t: "Store the times in Malaysia time instead" },
        { t: "Keep UTC, and convert to Malaysia time when grouping into days for reports", right: true },
        { t: "Shift every order by 8 hours when loading" },
      ],
      why: "UTC storage is right: it's unambiguous and works if the business expands across zones. The bug is grouping by the UTC date. Convert to the business's time zone at the point of grouping, and the two systems agree.",
      lesson: "time-zones",
    },
    {
      id: "zero-rows",
      source: "Sales director",
      situation:
        "The dashboard showed no online sales for Sunday. The job ran green: the source API returned an empty list because of an expired token, and the pipeline loaded zero rows.",
      options: [
        { t: "Renew the token and set a calendar reminder for next time" },
        { t: "Make empty results an error, and alert when row counts fall far below normal", right: true },
        { t: "Add a \"last updated\" time to the dashboard" },
      ],
      why: "The job did what it was told; nothing checked the result. A row-count check against a normal range would have flagged Sunday at once, whatever the cause: an expired token, an empty file, a filter bug.",
      lesson: "silent-failure",
    },
    {
      id: "nulls-key",
      source: "Data check",
      situation:
        "A third of yesterday's orders have no customer ID after a change in the checkout app. Nothing failed, and the customer reports quietly dropped those orders.",
      options: [
        { t: "Add a check that alerts when null customer IDs rise above normal", right: true },
        { t: "Fill missing IDs with \"UNKNOWN\" so the orders show up" },
        { t: "Filter out orders without a customer ID in the pipeline" },
      ],
      why: "Filling or filtering hides the symptom. A check on null rates in key columns turns a silent change upstream into an alert on day one, so someone fixes the checkout app.",
      lesson: "silent-failure",
    },
    {
      id: "new-margin-logic",
      source: "Change request",
      situation:
        "Finance changes how margin is calculated (shipping now counts as a cost). The analyst updates the pipeline, and from today margin is two points lower. The trend chart shows a cliff.",
      options: [
        { t: "Leave it: the new logic is correct" },
        { t: "Restate the history with the new logic in monthly chunks, and note the change on the report", right: true },
        { t: "Revert to the old logic until year end" },
      ],
      why: "A cliff that's only a definition change will be read as a business problem. Backfilling history (in chunks, so sources and the warehouse aren't overloaded) keeps the trend comparable, and a note explains it.",
      lesson: "backfill",
    },
    {
      id: "backfill-overwrite",
      source: "Backfill plan",
      situation:
        "To fix a bug in last year's data, an engineer plans to rerun the full pipeline for all of 2025 in one go, overwriting the live tables during working hours.",
      options: [
        { t: "Go ahead: it's the quickest way" },
        { t: "Cancel it: last year doesn't matter" },
        { t: "Run month by month into a staging copy, check the results, then swap in", right: true },
      ],
      why: "A single huge run can overload the source, fail halfway with half-fixed tables, and show users a mix of old and new during the day. Chunked runs into staging, checked against expectations before swapping, are recoverable.",
      lesson: "backfill",
    },
    {
      id: "dashboard-patch",
      source: "Dashboard",
      situation:
        "The returns figure is wrong because the pipeline counts exchanges as returns. A report builder adds a filter to the dashboard to exclude exchanges.",
      options: [
        { t: "Good enough: the dashboard is now right" },
        { t: "Add the same filter to every other report that uses returns" },
        { t: "Fix the returns logic in the pipeline, add a test for exchanges, then remove the filter", right: true },
      ],
      why: "Other reports, exports and analysts still read the wrong table. Fixing the transform once (with a test so it stays fixed) corrects every consumer. Copying the filter around creates many places to forget.",
      lesson: "dont-fix-downstream",
    },
    {
      id: "file-resend",
      source: "Partner feed",
      situation:
        "A logistics partner sometimes resends the same delivery file with corrections. Each file is appended, so corrected deliveries appear twice.",
      options: [
        { t: "Ask the partner to stop resending files" },
        { t: "Merge on delivery ID, keeping the latest version of each delivery", right: true },
        { t: "Delete duplicates by hand when someone notices" },
      ],
      why: "Corrections are useful; the load just needs to expect them. Merging on the delivery's own ID (keeping the newest) means a resend updates rather than duplicates, however many times it comes.",
      lesson: "idempotent",
    },
    {
      id: "type-change",
      source: "Source system release",
      situation:
        "The ERP team will change product codes from numbers to text (\"10023\" becomes \"P-10023\") next month. Joins in three pipelines use the numeric code.",
      options: [
        { t: "Wait and fix whatever breaks after the release" },
        { t: "Agree the new format with the ERP team, add a schema check, and update the joins before the release", right: true },
        { t: "Strip the \"P-\" prefix in the pipeline forever" },
      ],
      why: "A known schema change is the cheap moment to act: agree the format, update the joins and add a check that fails on the wrong type, so a surprise version of this can't slip through. Stripping prefixes forever bakes in a hidden rule.",
      lesson: "schema-drift",
    },
    {
      id: "dst-partner",
      source: "UK partner feed",
      situation:
        "A UK partner sends local timestamps without a zone. Twice a year, when UK clocks change, an hour of their orders lands on the wrong day or appears twice.",
      options: [
        { t: "Ask them to send UTC, or include the offset; convert on arrival and store in UTC", right: true },
        { t: "Add one hour to their timestamps all year" },
        { t: "Ignore it: it's two days a year" },
      ],
      why: "A local time without its zone is ambiguous on clock-change days (one hour happens twice in autumn). With UTC or an offset in the feed, the conversion is exact all year.",
      lesson: "time-zones",
    },
  ],
};

export default GAME;
