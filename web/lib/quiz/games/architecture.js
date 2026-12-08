// Data architecture: where data should live and how it should flow.
// Plain-language calls a data team meets, no vendor names needed.

const GAME = {
  slug: "blueprint",
  name: "Blueprint",
  pillar: "architecture",
  blurb:
    "Reports slow the shop's checkout. Three teams keep their own customer list. Someone wants real-time everything. Pick where data should live and how it should flow.",
  intro:
    "Data architecture is a set of choices about where data lives, how it moves and who serves it. Get them wrong and you get slow apps, five versions of the customer, and pipelines nobody can change. Each round is a choice a growing company faces.",
  how: [
    "Each round: a need from the business and some ways to meet it.",
    "Pick the design that meets the need without building more than it needs.",
    "100 points for the best call. The reveal says what the others cost.",
  ],
  question: "What's the best design?",
  lessons: {
    "separate-workloads": {
      title: "Keep reporting off the operational database",
      summary:
        "Operational databases are built for many small, fast writes (orders, payments). Heavy reporting queries on the same database slow the business down, and reporting needs history the app doesn't keep.",
      defend: "Copy data to a separate analytical store (warehouse or replica) for reports, and keep operational systems for operations.",
    },
    "single-source": {
      title: "One master for each key entity",
      summary:
        "When customers, products or staff are maintained in several systems, they drift apart. Every report then argues about which list is right.",
      defend: "Pick one system as the master for each key entity, have others read from it, and match records across systems with a shared ID.",
    },
    "fit-latency": {
      title: "As fresh as the decision needs",
      summary:
        "Real-time pipelines are more complex and expensive to build and run. Most decisions (monthly reviews, weekly planning) don't change if data is a few hours old.",
      defend: "Ask how quickly someone acts on the data. Use streaming only where minutes matter; daily or hourly batch elsewhere.",
    },
    layers: {
      title: "Raw, cleaned, ready to use",
      summary:
        "Transforming data on the way in and keeping only the result means a bug in the logic destroys the original. Nobody can reprocess or check what the source said.",
      defend: "Land raw data unchanged, then build cleaned and business-ready layers from it, so any layer can be rebuilt.",
    },
    "simple-first": {
      title: "Build for today's scale",
      summary:
        "Big-company architectures (clusters, data lakes, microservices) bring big-company running costs. For gigabytes of data and a small team, a simple setup is faster, cheaper and easier to keep right.",
      defend: "Choose the simplest design that meets current needs with some headroom, and plan how you'd grow out of it.",
    },
    "semantic-layer": {
      title: "Define metrics once",
      summary:
        "When every dashboard calculates revenue, margin and churn its own way, numbers disagree and a definition change means editing dozens of reports.",
      defend: "Define shared metrics once, in a modelled table or a metrics layer, and have every report use those definitions.",
    },
  },
  scenarios: [
    {
      id: "reports-slow-checkout",
      source: "IT incident",
      situation:
        "Every Monday at 9 am the online shop slows down. The finance team's dashboards query the shop's live database directly for last week's numbers.",
      options: [
        { t: "Buy a bigger database server" },
        { t: "Copy shop data to a separate reporting database each night and point dashboards there", right: true },
        { t: "Ask finance to run reports at night" },
      ],
      why: "Reporting and selling compete for the same database. A separate reporting copy removes the contention, and can keep history the shop doesn't need. A bigger server only delays the problem.",
      lesson: "separate-workloads",
    },
    {
      id: "three-customer-lists",
      source: "Sales operations",
      situation:
        "Sales keeps customers in the CRM, Finance in the accounting system and Service in a spreadsheet. Each has a slightly different list, and addresses disagree.",
      options: [
        { t: "Build a report that shows all three lists side by side" },
        { t: "Merge everything into one spreadsheet each month" },
        { t: "Make one system the master for customers, with a shared ID the others use", right: true },
      ],
      why: "Three lists maintained in three places will keep drifting. One master (often the CRM) with a shared customer ID means a fix happens once and every system and report agrees.",
      lesson: "single-source",
    },
    {
      id: "realtime-board",
      source: "Board request",
      situation:
        "A director asks for the monthly board pack to run on \"real-time data\", like the online shop's live sales ticker.",
      options: [
        { t: "Build a streaming pipeline for all board metrics" },
        { t: "Keep the daily batch: the board acts monthly, and live numbers would change mid-meeting", right: true },
        { t: "Refresh the board pack every minute from the shop database" },
      ],
      why: "Freshness should match how fast someone acts. The board decides monthly; numbers that change during the meeting add confusion, not value. The live ticker can stay a separate, simple feed.",
      lesson: "fit-latency",
    },
    {
      id: "fraud-batch",
      source: "Payments team",
      situation:
        "Card fraud checks run on a nightly batch. By the time a suspicious pattern is flagged, the goods have shipped.",
      options: [
        { t: "Run the batch twice a night" },
        { t: "Keep the batch and add a manual review in the morning" },
        { t: "Score transactions as they happen, before the order is released", right: true },
      ],
      why: "Here minutes matter: the decision (ship or hold) happens right after payment. This is where streaming or an in-line check earns its cost. Faster batches still leave a gap.",
      lesson: "fit-latency",
    },
    {
      id: "no-raw",
      source: "Pipeline review",
      situation:
        "The pipeline cleans and converts supplier files as it loads them, and keeps only the cleaned table. A bug in the currency conversion went unnoticed for two months.",
      options: [
        { t: "Land each file unchanged first, then clean it into a separate table", right: true },
        { t: "Fix the bug and add a comment in the code" },
        { t: "Ask suppliers to resend two months of files" },
      ],
      why: "With only the cleaned table, the original values are gone: the bug can be fixed going forward but two months can't be recalculated without asking suppliers again. Keeping raw data means any layer can be rebuilt after a fix.",
      lesson: "layers",
    },
    {
      id: "analysts-raw",
      source: "Analyst complaint",
      situation:
        "Analysts query raw tables directly. Each writes their own cleaning (removing test orders, fixing time zones), and their answers differ.",
      options: [
        { t: "Ban analysts from the warehouse" },
        { t: "Write a cleaning guide for analysts" },
        { t: "Build cleaned and business-ready tables once, and point analysts there", right: true },
      ],
      why: "Raw data is for rebuilding, not for every user to clean again. Shared cleaned tables do the fixes once; analysts start from the same place and get the same answers. A guide relies on everyone following it the same way.",
      lesson: "layers",
    },
    {
      id: "big-data-small",
      source: "Vendor proposal",
      situation:
        "A vendor proposes a data lake with a processing cluster for the company's data: 40 GB in total, growing about 5 GB a year, looked after by two analysts.",
      options: [
        { t: "Accept: it will scale for the future" },
        { t: "Use a managed warehouse or database sized for the data, and revisit if it grows many times over", right: true },
        { t: "Keep everything in spreadsheets" },
      ],
      why: "40 GB fits comfortably in an ordinary database or a small managed warehouse. A cluster brings running costs and skills two analysts would spend their time on instead of analysis. Spreadsheets swing too far the other way: no history, access control or shared logic.",
      lesson: "simple-first",
    },
    {
      id: "microservices",
      source: "Architecture meeting",
      situation:
        "To serve one internal dashboard, a developer proposes five services: ingestion, transformation, metrics, caching and an API, each with its own deployment.",
      options: [
        { t: "Good: each part can scale on its own" },
        { t: "Build one service now; split later only if parts need different scaling", right: true },
        { t: "Buy a dashboard product instead of building anything" },
      ],
      why: "Five services for one dashboard means five things to deploy, monitor and keep compatible. Start with one well-organised service; split along real pressure points if they appear. Buying may be right too, but it's a different question.",
      lesson: "simple-first",
    },
    {
      id: "margin-everywhere",
      source: "Finance director",
      situation:
        "Margin is calculated inside 23 dashboards, each slightly differently. Finance wants to change the formula to include freight.",
      options: [
        { t: "Update each dashboard's formula" },
        { t: "Send a memo with the new formula" },
        { t: "Define margin once in a shared table or metrics layer, and repoint the dashboards to it", right: true },
      ],
      why: "23 copies of a formula means 23 places to update and 23 chances to get it wrong, today and at every future change. Define it once; then the change is one edit, and every report agrees.",
      lesson: "semantic-layer",
    },
    {
      id: "spreadsheet-master",
      source: "Pricing team",
      situation:
        "Product prices live in a spreadsheet on one person's laptop. The website and the warehouse copy it in by hand each month.",
      options: [
        { t: "Move prices into a system that is the master for prices, and have other systems read from it", right: true },
        { t: "Put the spreadsheet on a shared drive" },
        { t: "Email the spreadsheet to everyone who needs it" },
      ],
      why: "Prices are a key entity. A master system (ERP or a product system) with access control and history, read by the website and warehouse, removes hand copying. A shared drive helps a little, but copies still drift.",
      lesson: "single-source",
    },
    {
      id: "reverse-etl",
      source: "Sales request",
      situation:
        "Sales wants each customer's lifetime value, calculated in the warehouse, shown in the CRM so reps see it during calls. A rep currently exports a CSV and imports it weekly.",
      options: [
        { t: "Have reps open the warehouse dashboard during calls" },
        { t: "Keep the weekly CSV" },
        { t: "Schedule an automated sync of the field from the warehouse to the CRM", right: true },
      ],
      why: "The value is calculated once in the warehouse; an automated sync puts it where reps work, with no hand steps to forget. The CSV route breaks when someone is on leave; a second screen during calls rarely gets used.",
      lesson: "semantic-layer",
    },
  ],
};

export default GAME;
