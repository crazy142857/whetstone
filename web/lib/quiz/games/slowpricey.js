// Data architecture: why is this query slow, or this bill so big?
// Partitions, columnar files, small files, storage tiers and
// precomputing, with the sums in each reveal.

const GAME = {
  slug: "slow-and-pricey",
  name: "Slow and Pricey",
  pillar: "architecture",
  blurb:
    "The dashboard takes two minutes and the cloud bill doubled. Find the design choice behind each one: scanning everything, the wrong file format, a million tiny files, or data in the wrong place.",
  intro:
    "Most cloud warehouses charge for what a query reads and get slower the more they read. So the biggest wins usually come from reading less: filter on the way the data is split, keep it in a column format, avoid swarms of tiny files, and precompute what everyone asks for. Each round is a slow or costly setup. Pick the change that fixes it.",
  how: [
    "Each round: a slow query or a big bill, with the facts.",
    "Pick the change that does the most for the least effort.",
    "100 points for the right call. The reveal explains why, with the numbers.",
  ],
  question: "What's the best fix?",
  lessons: {
    "partition-filter": {
      title: "Filter on the partition",
      summary:
        "A table split by date (partitioned) only lets the warehouse skip days when the query filters on that date column directly. Wrapping the column in a function, or filtering on a different date, reads every partition.",
      defend: "Filter on the partition column as it is stored (event_date >= '2026-11-01'), and check the query plan shows partitions skipped.",
    },
    "columnar": {
      title: "Column formats read only what you ask for",
      summary:
        "Row formats like CSV and JSON have to be read whole. Column formats like Parquet store each column separately and compressed, so a query touching 3 of 80 columns reads a small slice.",
      defend: "Land analytical data as Parquet (or the warehouse's native tables), not CSV or JSON.",
    },
    "select-columns": {
      title: "SELECT * pays for every column",
      summary:
        "In a column store the cost is the columns you read. SELECT * on a wide table pays for all of them, even the ones the dashboard never shows. LIMIT doesn't help: the scan happens first.",
      defend: "Name the columns you need. Don't rely on LIMIT to make a big scan cheap.",
    },
    "small-files": {
      title: "Too many tiny files",
      summary:
        "A stream that writes a file every few seconds leaves millions of tiny files. Opening each one costs time, so a query can spend most of its run listing and opening files.",
      defend: "Compact small files into larger ones (a few hundred MB each) on a schedule.",
    },
    "storage-tier": {
      title: "Keep old data somewhere cheap",
      summary:
        "Data that's rarely read doesn't need the fastest, priciest storage. Cold tiers cost a fraction, at the price of slower or paid retrieval.",
      defend: "Move data nobody has queried in months to a cheaper tier, and check retrieval costs against how often it's needed.",
    },
    "precompute": {
      title: "Precompute what everyone asks for",
      summary:
        "When fifty people open the same dashboard, it runs the same heavy aggregation fifty times. A small summary table refreshed once does the work once.",
      defend: "Build a summary (or materialized view) at the grain the dashboard shows, refreshed on a schedule.",
    },
  },
  scenarios: [
    {
      id: "date-function",
      source: "Daily sales dashboard",
      situation:
        "The events table is partitioned by event_date, one partition a day, two years kept. This query reads all 730 days every time:",
      code: "SELECT store, SUM(amount)\nFROM events\nWHERE FORMAT_DATE('%Y-%m', event_date) = '2026-11'\nGROUP BY store;",
      options: [
        { t: "Add an index on store" },
        { t: "Add LIMIT 1000" },
        { t: "Filter on event_date directly: BETWEEN '2026-11-01' AND '2026-11-30'", right: true },
      ],
      why: "Wrapping event_date in a function stops the warehouse from skipping partitions, so it reads 730 days. Filtering the column directly reads 30, about 4% of the data. LIMIT applies after the scan, and column stores don't use indexes that way.",
      lesson: "partition-filter",
    },
    {
      id: "wrong-date",
      source: "Finance month-end query",
      situation:
        "The orders table is partitioned by created_date. Finance's query filters on paid_date for November and reads the whole table. Orders are usually paid within 3 days of creation.",
      options: [
        { t: "Also filter created_date from late October to the end of November, so only those partitions are read", right: true },
        { t: "Re-partition the table by paid_date and break every other query" },
        { t: "Nothing can be done: the filter is on the wrong date" },
      ],
      why: "A partition filter only helps on the partition column. Adding created_date BETWEEN '2026-10-25' AND '2026-11-30' (a safe margin for the 3-day lag) reads about 37 days instead of everything, and paid_date still picks the exact rows. Check for very late payers before relying on the margin.",
      lesson: "partition-filter",
    },
    {
      id: "csv-landing",
      source: "Data lake bill",
      situation:
        "Web logs land as CSV, 400 GB a day with 80 columns. Analysts mostly query 4 columns. Every query reads the full files.",
      options: [
        { t: "Gzip the CSV files" },
        { t: "Ask analysts to query less often" },
        { t: "Convert them to Parquet", right: true },
      ],
      why: "CSV must be read row by row, all 80 columns. Parquet stores columns separately and compressed, so 4 of 80 columns is roughly 5% of the data before compression helps further. Gzip makes files smaller but every query still decompresses all columns.",
      lesson: "columnar",
    },
    {
      id: "select-star-limit",
      source: "Cost alert",
      situation:
        "One notebook cell costs RM90 each time it runs. It's used to peek at the data:",
      code: "SELECT * FROM customer_events LIMIT 10;",
      facts: ["customer_events: 6 TB, 120 columns, column store"],
      options: [
        { t: "It's only 10 rows: the cost must be wrong" },
        { t: "Use the table preview, or name a few columns with a partition filter", right: true },
        { t: "Lower the limit to 5" },
      ],
      why: "In most warehouses LIMIT doesn't reduce what's scanned: SELECT * reads all 120 columns of all 6 TB. The free table preview, or a query naming 3 columns for one day's partition, reads a tiny fraction.",
      lesson: "select-columns",
    },
    {
      id: "wide-dashboard",
      source: "Executive dashboard",
      situation:
        "A dashboard tile shows revenue by region. Its query is SELECT * from a 200-column orders table, and the tool then uses region and amount.",
      options: [
        { t: "Select only region, amount and the date you filter on", right: true },
        { t: "Add more memory to the warehouse" },
        { t: "Cache the dashboard for a week" },
      ],
      why: "The tile needs 3 columns but pays for 200. Naming them cuts what's read to about 1.5% of the table. Bigger warehouses just read the same waste faster, and a week-old cache would show stale revenue.",
      lesson: "select-columns",
    },
    {
      id: "streaming-files",
      source: "Clickstream table",
      situation:
        "A stream writes a new file every 5 seconds into the clicks table. After a year, a simple count over one month takes 9 minutes, and the query plan shows most of the time is 'listing and opening files'.",
      question: "About how many files does one month hold, and what's the fix?",
      options: [
        { t: "About 8,600 files; add partitions" },
        { t: "About 518,000 files; compact them into larger files", right: true },
        { t: "About 30 files; use a bigger warehouse" },
      ],
      why: "One file every 5 seconds is 12 a minute, 17,280 a day, 518,400 in 30 days. Opening half a million tiny files dominates the run. A nightly compaction into files of a few hundred MB turns that into a few hundred files.",
      lesson: "small-files",
    },
    {
      id: "old-logs",
      source: "Storage review",
      situation:
        "The platform keeps 5 years of raw logs, 500 TB, on hot storage at about RM100 per TB a month. Access logs show nothing older than 6 months was read in the past year. The last 6 months are 50 TB.",
      options: [
        { t: "Delete everything older than 6 months" },
        { t: "Keep it all hot in case someone needs it" },
        { t: "Move the older 450 TB to a cold tier (about RM10 per TB a month), and check retention rules first", right: true },
      ],
      why: "Hot storage costs 500 x 100 = RM50,000 a month. Moving 450 TB to cold costs 450 x 10 = RM4,500 plus 50 x 100 = RM5,000 hot: about RM9,500, saving roughly RM40,000 a month. Deleting may break a legal retention rule, so check that before removing anything.",
      lesson: "storage-tier",
    },
    {
      id: "cold-dashboard",
      source: "Archive plan",
      situation:
        "Someone proposes moving last year's sales to cold storage to save money. The year-on-year dashboard reads last year's sales every morning for 40 people.",
      options: [
        { t: "Move it: cold storage is cheaper" },
        { t: "Keep last year's sales hot, or keep a small summary of it hot", right: true },
        { t: "Remove the year-on-year comparison" },
      ],
      why: "Cold tiers are cheap to store but slow and often paid per read. Data read every day by 40 people is hot by definition. A small daily summary of last year kept hot gives most of the saving without breaking the dashboard.",
      lesson: "storage-tier",
    },
    {
      id: "fifty-runs",
      source: "Monday morning slowdown",
      situation:
        "Every Monday at 9:00, 50 managers open the weekly sales dashboard. Each open runs the same query over 2 TB of transactions to total sales by store and week. The warehouse queues and the bill spikes.",
      options: [
        { t: "Give the warehouse more compute on Mondays" },
        { t: "Stagger managers' start times" },
        { t: "Build a store-by-week summary table, refreshed after the nightly load", right: true },
      ],
      why: "Fifty identical runs read 50 x 2 TB = 100 TB. A summary at store-by-week grain (a few thousand rows) is computed once after the load; each open then reads kilobytes. More compute pays to repeat the same work faster.",
      lesson: "precompute",
    },
    {
      id: "join-every-time",
      source: "Customer 360 view",
      situation:
        "The 'customer 360' view joins seven large tables and takes 4 minutes. Customer service uses it 3,000 times a day to look up one customer at a time. The underlying data changes overnight.",
      options: [
        { t: "Materialise the view as a table once a night after the loads", right: true },
        { t: "Teach customer service SQL" },
        { t: "Split it into seven separate lookups in the app" },
      ],
      why: "The data only changes overnight, so every one of the 3,000 daily runs repeats the same 7-way join. Building it once a night does that work once; each lookup then reads one row. Seven separate lookups move the join into the app and multiply the queries.",
      lesson: "precompute",
    },
    {
      id: "json-blob",
      source: "Product analytics",
      situation:
        "Events are stored as one JSON text column per row. Every query parses the whole JSON to pull out two fields, and costs grow with the full JSON size.",
      options: [
        { t: "Extract the commonly used fields into their own columns when loading", right: true },
        { t: "Store the JSON compressed" },
        { t: "Move events to a row-based database" },
      ],
      why: "A single JSON column is a row format hiding inside a column store: reading one field means reading and parsing everything. Pulling the fields people use into real columns lets the warehouse read just those, and the raw JSON can stay alongside for the rare deep dive.",
      lesson: "columnar",
    },
  ],
};

export default GAME;
