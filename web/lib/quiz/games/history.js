// Data modeling: things change. Customers move, products change category,
// prices go up. Each round asks how a model should keep (or not keep) the
// history, so last year's report still adds up. Made-up company and data.

const GAME = {
  slug: "history-keeper",
  name: "History Keeper",
  pillar: "modeling",
  blurb:
    "A customer moves from Penang to Johor. A product switches category. Should last year's sales move with them? Decide how each table keeps its history, so old reports don't quietly change.",
  intro:
    "When an attribute changes, a table can overwrite it, keep the old and new side by side, or keep the value as it was at the time of each sale. Each choice answers a different question. Pick wrong and last year's region totals rewrite themselves every time someone moves house. Each round is a change landing in your model. Choose how to handle it.",
  how: [
    "Each round: a change to a customer, product or price, and the questions the business asks.",
    "Pick the way to model it that keeps those answers right.",
    "100 points for the right call. The reveal shows what the other choices would break.",
  ],
  question: "How should the model handle this change?",
  lessons: {
    "history-overwrite": {
      title: "Overwrite when the past was simply wrong",
      summary:
        "A typo in a name or a corrected date of birth isn't history; the old value was a mistake. Overwriting it (keep only the latest) is right, and every report should use the fixed value.",
      defend: "Overwrite corrections in place; keep a change log if you need to know who fixed what.",
    },
    "history-versions": {
      title: "Keep versions when the past mattered",
      summary:
        "When a customer moves region, sales made while they lived in Penang belong to Penang. A new row per version, each with its valid-from and valid-to dates, keeps old totals where they happened.",
      defend: "Add a new dimension row for each change with effective dates and a current flag, and point each fact at the version valid on its date.",
    },
    "history-at-event": {
      title: "Store the value on the event",
      summary:
        "Some values belong to the moment: the price paid, the discount given, the exchange rate used. They should be stored on the sale itself, not looked up from today's price list.",
      defend: "Copy transaction-time values like price and rate onto the fact row when it's written.",
    },
    "history-as-of": {
      title: "Ask which view the question needs",
      summary:
        "'Sales by the customer's region at the time' and 'sales by where customers live now' are both valid questions with different answers. The model should be able to give both, and reports should say which.",
      defend: "Keep versions plus a 'current' attribute, and label reports 'as at the time' or 'as of today'.",
    },
    "history-snapshot": {
      title: "Snapshot states that change daily",
      summary:
        "Balances, stock levels and pipeline stages change all the time. If you only keep the latest, you can't ask what they were last month.",
      defend: "Take a periodic snapshot (daily or monthly) of states you'll want to look back on.",
    },
  },
  scenarios: [
    {
      id: "name-typo",
      source: "Customer table",
      situation: "A customer's surname was entered as \"Tna\" instead of \"Tan\" at sign-up. Support has fixed it.",
      options: [
        { t: "Overwrite the name: the old value was a mistake", right: true },
        { t: "Add a new version row with the fixed name" },
        { t: "Store the name on every order" },
      ],
      why: "Nobody will ever want a report by the misspelled name. Versioning a typo only creates two rows for one person that every report must deduplicate.",
      lesson: "history-overwrite",
    },
    {
      id: "dob-fix",
      source: "Member table",
      situation: "A member's date of birth was imported wrongly as 1 Jan 2000 and is corrected to 14 Aug 1988. Reports group members by age band.",
      options: [
        { t: "Keep both versions with effective dates" },
        { t: "Snapshot the member table monthly" },
        { t: "Overwrite the date of birth", right: true },
      ],
      why: "Their age band was always the 1988 one; the import was wrong. Overwriting fixes every past and future report at once.",
      lesson: "history-overwrite",
    },
    {
      id: "moved-region",
      source: "Customer table",
      situation: "A shop owner moves from Penang to Johor. Regional managers are paid on their region's sales, including last year's.",
      options: [
        { t: "Overwrite the region with Johor" },
        { t: "Add a new version of the customer for Johor, dated from the move", right: true },
        { t: "Delete last year's Penang sales" },
      ],
      why: "Overwrite would move last year's Penang sales to Johor, changing a bonus already paid. A new version keeps old sales in Penang and new ones in Johor.",
      lesson: "history-versions",
    },
    {
      id: "product-category",
      source: "Product table",
      situation: "\"Oat milk\" moves from the Dairy category to Plant-based in July. Category managers compare this year to last year.",
      options: [
        { t: "Overwrite the category" },
        { t: "Store category on every sale row only" },
        { t: "Keep a version per category with dates, plus a current category for like-for-like views", right: true },
      ],
      why: "Versions let Dairy's past results stay Dairy's; the current category lets someone ask 'how did today's Plant-based range do last year?'. Overwriting quietly moves last year's oat milk out of Dairy.",
      lesson: "history-versions",
    },
    {
      id: "price-paid",
      source: "Orders",
      situation: "Revenue reports join each order line to the product table's current price. The price of a jar of sambal went up from RM 12 to RM 14 last week.",
      options: [
        { t: "Version the product table's price" },
        { t: "Store the price actually charged on each order line", right: true },
        { t: "Overwrite the price and rerun last month" },
      ],
      why: "Every old order is now being valued at RM 14, so last year's revenue just grew. The price charged is a fact of the sale; store it on the order line.",
      lesson: "history-at-event",
    },
    {
      id: "fx-rate",
      source: "Export sales",
      situation: "Sales in SGD are converted to MYR in reports using today's exchange rate, so last quarter's revenue changes every morning.",
      options: [
        { t: "Store the rate (or the MYR amount) used on the day of each sale", right: true },
        { t: "Overwrite the rate weekly instead of daily" },
        { t: "Keep versions of the customer table" },
      ],
      why: "A closed quarter shouldn't move. The rate on the day of the sale belongs to the sale; store it there, and use today's rate only when someone explicitly asks for it.",
      lesson: "history-at-event",
    },
    {
      id: "discount-rule",
      source: "Promotions",
      situation: "The member discount changed from 5% to 8% in October. A report recalculates each order's discount from the current rule.",
      options: [
        { t: "Version the discount rule table" },
        { t: "Snapshot the rule monthly" },
        { t: "Store the discount given on each order", right: true },
      ],
      why: "September orders got 5%, and the report now says 8%. The discount given is part of the sale; store it when the order is written.",
      lesson: "history-at-event",
    },
    {
      id: "two-questions",
      source: "Sales director",
      situation: "You keep customer versions. The director asks for \"sales by region for the last two years\", and the team argues about whether a moved customer's old sales count in their old or new region.",
      options: [
        { t: "Always use the region at the time" },
        { t: "Ask which question they mean, and label the report 'region at the time' or 'region today'", right: true },
        { t: "Always use the current region" },
      ],
      why: "Both are valid: 'at the time' for performance, 'today' for planning territories. With versions plus a current region you can give either, but the report must say which.",
      lesson: "history-as-of",
    },
    {
      id: "segment-now",
      source: "Marketing",
      situation: "Marketing wants a list of customers in the Gold tier now, with their total spend over the last three years. Tiers are versioned.",
      options: [
        { t: "Join each sale to the tier at the time and keep only Gold sales" },
        { t: "Pick customers by their current tier, then total all their sales", right: true },
        { t: "Overwrite tier history to make it simpler" },
      ],
      why: "The question is about who is Gold today, so filter by current tier. Joining by tier at the time would drop spend from before they reached Gold.",
      lesson: "history-as-of",
    },
    {
      id: "stock-levels",
      source: "Warehouse",
      situation: "The stock table holds today's quantity per item, updated every hour. The buyer asks how stock of school bags looked on the 1st of each month last year.",
      options: [
        { t: "Version the item table" },
        { t: "Store stock on every order" },
        { t: "Start a daily snapshot of stock per item; the past can only be rebuilt from movements, if those were kept", right: true },
      ],
      why: "A table that's overwritten every hour has no past. A daily snapshot answers 'what was it then?' from now on; last year can only be rebuilt from stock movements, if they were stored.",
      lesson: "history-snapshot",
    },
    {
      id: "pipeline-stage",
      source: "Sales operations",
      situation: "The deals table shows each deal's current stage. Management wants to know how many deals were at Proposal at the end of each month this year.",
      options: [
        { t: "Take a month-end snapshot of every deal's stage (or log each stage change)", right: true },
        { t: "Overwrite stages less often" },
        { t: "Count today's deals at Proposal" },
      ],
      why: "Today's stage can't tell you March's. A snapshot or stage-change log keeps every month-end view; without one, the history is gone.",
      lesson: "history-snapshot",
    },
  ],
};

export default GAME;
