// Data architecture: how fresh does this data need to be, and how should it
// move? Each round is a real need; the right answer is the cheapest design
// that meets it.

const STREAM = "Streaming, within seconds";
const MICRO = "Every 15 minutes";
const HOURLY = "Hourly";
const DAILY = "Once a day, overnight";

const opts = (right) => [STREAM, MICRO, HOURLY, DAILY].map((t) => (t === right ? { t, right: true } : { t }));

const GAME = {
  slug: "batch-or-stream",
  name: "Batch or Stream?",
  pillar: "architecture",
  blurb:
    "Fraud checks, the board pack, warehouse stock, a delivery tracker. How fresh does each really need to be? Pick the cheapest way to move the data that still gets there in time.",
  intro:
    "Fresher data costs more: streaming pipelines are harder to build, test, run and fix than a nightly load. The right freshness is set by how quickly someone acts on the data. Each round is a need from the business. Pick how often the data should move, or how.",
  how: [
    "Each round: who uses the data, and what they do with it.",
    "Pick the least complex option that is still fresh enough.",
    "100 points for the best call. The reveal says what the others cost or miss.",
  ],
  question: "How often should this data move?",
  lessons: {
    "freshness-need": {
      title: "Fresh enough for the action",
      summary:
        "Data only needs to be as fresh as the fastest decision made from it. A report read at Monday's meeting gains nothing from second-by-second updates.",
      defend: "Ask who acts on the data and how soon after it changes. Pick the slowest schedule that still arrives before that.",
    },
    "stream-when-seconds": {
      title: "Stream when seconds change the outcome",
      summary:
        "Some decisions happen inside a transaction or a live process: stopping a fraudulent payment, rerouting a driver, alerting on a failing machine. A batch, however frequent, arrives after the moment has passed.",
      defend: "Use streaming or in-line checks where the action has to happen within seconds or minutes of the event.",
    },
    "cost-of-fresh": {
      title: "Every step fresher costs more",
      summary:
        "Moving from daily to hourly multiplies runs, and streaming adds always-on infrastructure, ordering and duplicate handling, and on-call support. A small team pays for that in time it doesn't have.",
      defend: "Start with the simplest schedule, and move a feed to a faster one only when a real decision needs it.",
    },
    "incremental-load": {
      title: "Move what changed, not everything",
      summary:
        "Reloading a whole large table every run is slow and loads the source system. Loading only new and changed rows (by a change timestamp, or the database's change log) is faster and gentler.",
      defend: "For big tables, load incrementally from a reliable change marker, and run an occasional full reconciliation.",
    },
    "on-demand": {
      title: "Sometimes don't copy at all",
      summary:
        "A screen that needs one current value (today's stock for one product, one customer's balance) can ask the source system directly. Copying everything just to look up one thing adds lag and work.",
      defend: "For single lookups of current values, call the source (through an API or a read replica) instead of copying it into the warehouse.",
    },
  },
  scenarios: [
    {
      id: "board-pack",
      source: "Finance",
      situation: "The monthly board pack summarises revenue, margin and cash for the previous month. It's prepared in the first week of the month.",
      options: opts(DAILY),
      why: "The board acts monthly, and the pack covers a closed month. A nightly load is already more than fresh enough. Anything faster adds cost and, worse, numbers that shift while the pack is being written.",
      lesson: "freshness-need",
    },
    {
      id: "card-fraud",
      source: "Payments",
      situation: "Each card payment must be checked for fraud before the order is confirmed to the customer.",
      options: opts(STREAM),
      why: "The decision (confirm or hold) happens within the payment itself. Even a 15-minute batch confirms the order before the check runs. This needs scoring in the payment flow, within seconds.",
      lesson: "stream-when-seconds",
    },
    {
      id: "sales-floor",
      source: "Store managers",
      situation: "Store managers check sales against target a few times a day to decide whether to move staff onto the floor or run a short promotion before closing.",
      options: opts(HOURLY),
      why: "Managers act a few times a day; data that's up to an hour old is enough to move staff or start an afternoon promotion. Streaming adds cost with no better decision; overnight is too late to act today.",
      lesson: "freshness-need",
    },
    {
      id: "delivery-tracker",
      source: "Customer service",
      situation: "Customers check a \"where's my installer\" page on the day of their appointment. The installer's van reports its location every minute.",
      options: opts(STREAM),
      why: "Customers waiting at home act on the location right away (when to be in, whether to call). Positions an hour old would be wrong. A live feed, kept simple (latest position only), fits.",
      lesson: "stream-when-seconds",
    },
    {
      id: "weekly-marketing",
      source: "Marketing",
      situation: "Marketing reviews campaign performance every Monday and decides next week's budget split.",
      options: opts(DAILY),
      why: "Budgets change weekly. A nightly load means Monday's review has everything to Sunday. Faster schedules would be paid for every day and used once a week.",
      lesson: "cost-of-fresh",
    },
    {
      id: "stock-replenish",
      source: "Warehouse",
      situation: "Pickers reorder fast-moving parts when the shelf count drops below a minimum. On busy days a part can sell out in an hour.",
      options: opts(MICRO),
      why: "With sell-outs possible within an hour, hourly data can arrive after the shelf is empty. Every 15 minutes gives pickers time to restock. True streaming adds little: a reorder takes longer than 15 minutes anyway.",
      lesson: "freshness-need",
    },
    {
      id: "machine-alarm",
      source: "Factory",
      situation: "A cutting machine's vibration sensor should trigger an alert so the operator can stop it before the blade breaks, which can happen within a minute of the vibration starting.",
      options: opts(STREAM),
      why: "The window to act is under a minute, so only a streaming alert (or logic on the machine itself) arrives in time. A 15-minute batch reports the broken blade.",
      lesson: "stream-when-seconds",
    },
    {
      id: "startup-dash",
      source: "Two-person data team",
      situation: "A small team wants all its dashboards on streaming data \"to be modern\". Nobody makes decisions more than once a day from them.",
      options: opts(DAILY),
      why: "With daily decisions, streaming buys nothing and costs a lot: always-on services, out-of-order and duplicate events, and someone on call. A nightly load is simpler, cheaper and easier to keep correct.",
      lesson: "cost-of-fresh",
    },
    {
      id: "orders-table",
      source: "Nightly load",
      situation: "The nightly job copies the whole 80-million-row orders table from the shop database, takes five hours and slows the shop's early-morning orders. Each order row has a reliable last-updated time.",
      question: "What's the best fix?",
      options: [
        { t: "Run the full copy at a quieter time" },
        { t: "Load only rows changed since the last run, using last-updated, with a weekly full check", right: true },
        { t: "Switch to streaming every order" },
        { t: "Copy the table once a week instead" },
      ],
      why: "Most of the 80 million rows don't change. Loading only changed rows takes minutes and barely touches the shop. A weekly reconciliation catches anything the timestamp misses (such as deletes).",
      lesson: "incremental-load",
    },
    {
      id: "deletes",
      source: "Incremental load",
      situation: "An incremental load picks up new and updated customers by their last-updated time. Customers who ask to be deleted are removed from the CRM, and they still show in the warehouse.",
      question: "What's the best fix?",
      options: [
        { t: "Read the CRM's change log, which records deletes as well as inserts and updates", right: true },
        { t: "Ignore it: deleted customers are rare" },
        { t: "Switch back to a full nightly reload" },
      ],
      why: "A deleted row has no last-updated time to find, so a timestamp-based load can't see it. A change log (change data capture) records deletes too, which matters for privacy requests. A full reload works but brings back the cost of copying everything.",
      lesson: "incremental-load",
    },
    {
      id: "stock-lookup",
      source: "Sales app",
      situation: "When a salesperson opens a product in the app, they want to see the current stock for that one product before promising a date.",
      question: "What's the best design?",
      options: [
        { t: "Stream all stock movements into the warehouse and query it" },
        { t: "Copy stock to the warehouse every 15 minutes" },
        { t: "Have the app ask the stock system for that product's current count", right: true },
      ],
      why: "One current value for one product is exactly what the stock system already knows. Asking it directly (through an API or read replica) is fresher and simpler than copying every movement somewhere else to look up one number.",
      lesson: "on-demand",
    },
  ],
};

export default GAME;
