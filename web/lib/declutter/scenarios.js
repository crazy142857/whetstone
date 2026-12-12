// Dashboard Declutter: a crowded dashboard, a reader and the one question
// they open it for. Keep the tiles that help answer it; remove the rest.
// Each tile has a `kind` (only for how it's drawn) and `keep`. Made-up
// companies and numbers.

export const KEEP = 0;
export const REMOVE = 1;
export const CHOICES = ["Keep", "Remove"];

export const DECLUTTER_LESSONS = {
  "dd-question": {
    game: "declutter",
    title: "Start from the reader's question",
    summary:
      "A dashboard is for someone deciding something. Every tile should help with that decision; tiles that answer nobody's question take attention from the ones that do.",
    defend: "Write the reader's question at the top, then keep only tiles that help answer it.",
  },
  "dd-decoration": {
    game: "declutter",
    title: "Decoration isn't information",
    summary:
      "Gauges, 3D effects, clip art, logos and animated counters take space and time to read without adding a fact.",
    defend: "Replace a gauge with a number and its target, and drop anything that doesn't carry data.",
  },
  "dd-duplicate": {
    game: "declutter",
    title: "Say each number once",
    summary:
      "The same figure as a tile, a chart and a table row makes readers check whether they differ, and they sometimes do, because the filters differ.",
    defend: "Show each number in one place, in the form that answers the question best.",
  },
  "dd-context": {
    game: "declutter",
    title: "Keep the comparison",
    summary:
      "A number alone doesn't say good or bad. The target, last year or the trend is what makes it readable, so decluttering must not strip the context.",
    defend: "Keep each key number next to the one thing it should be compared with.",
  },
  "dd-detail": {
    game: "declutter",
    title: "Detail belongs a click away",
    summary:
      "Row-level tables, every product's line and long lists bury the headline. People who need them can drill down or download.",
    defend: "Put the summary on the dashboard and move the detail to a linked page or an export.",
  },
};

const t = (title, shows, kind, keep, lesson, why) => ({ title, shows, kind, right: keep ? KEEP : REMOVE, lesson, why });

export const SCENARIOS = [
  {
    id: "sales-weekly",
    reader: "Regional sales manager",
    question: "Which branches are behind this week's target, so I know whom to call?",
    tiles: [
      t("Sales vs target by branch", "Bar per branch with a target line", "chart", true, "dd-question", "This is the question, answered in one picture: who is below the line."),
      t("Company logo", "The logo, large", "deco", false, "dd-decoration", "The manager knows which company they work for; it takes the best spot on the page."),
      t("Total sales gauge", "A speedometer dial at 87%", "deco", false, "dd-decoration", "A dial is a single number drawn large. The bar chart already shows the total against target."),
      t("Every transaction this week", "Table of 4,200 rows", "table", false, "dd-detail", "Nobody reads 4,200 rows to find a lagging branch. Link to it for anyone who needs it."),
      t("Weekly sales vs last year", "Line: this year and last, 12 weeks", "chart", true, "dd-context", "Shows whether 'behind target' is new or a pattern, and the season."),
      t("Total sales tile", "RM 1,284,000 (same as the gauge)", "kpi", false, "dd-duplicate", "The same total as the gauge. Once is enough, next to its target."),
    ],
    lesson: "dd-question",
  },
  {
    id: "support",
    reader: "Customer service lead",
    question: "Are customers waiting too long today, and when?",
    tiles: [
      t("Average wait by hour", "Column per hour with the 5-minute target", "chart", true, "dd-question", "Answers both halves: too long, and when."),
      t("3D pie of calls by channel", "Phone, chat, email, tilted pie", "deco", false, "dd-decoration", "Channel mix isn't the question, and a 3D pie distorts slice sizes anyway."),
      t("Waiting now", "14 people waiting, 9 min longest", "kpi", true, "dd-question", "The live number the lead acts on right now."),
      t("Agent photos", "Smiling headshots of 12 agents", "deco", false, "dd-decoration", "Friendly, but carries no information about waiting."),
      t("Average wait today", "6.2 min, target 5", "kpi", true, "dd-context", "The day's number with its target makes 'too long' a fact."),
      t("Average wait by hour (table)", "The hourly chart's numbers as a table", "table", false, "dd-duplicate", "Repeats the chart above. Readers will compare them looking for a difference."),
    ],
    lesson: "dd-decoration",
  },
  {
    id: "exec",
    reader: "Managing director, monthly",
    question: "Are we on track for the year, and what's dragging us?",
    tiles: [
      t("Revenue year to date vs plan", "RM 41.2m vs plan RM 44.0m", "kpi", true, "dd-context", "The headline with its plan: on track or not, at a glance."),
      t("Revenue by product line, 38 lines", "Line chart with 38 coloured lines", "chart", false, "dd-detail", "38 lines are unreadable. The question needs only the few that drag."),
      t("Biggest gaps to plan", "Top 5 product lines below plan, with the gap", "chart", true, "dd-question", "Answers 'what's dragging us' directly."),
      t("Revenue YTD (bar)", "One bar: RM 41.2m", "chart", false, "dd-duplicate", "A one-bar chart of the number the first tile already gives."),
      t("Margin vs plan", "31.4% vs plan 33%", "kpi", true, "dd-context", "Revenue can be on track while margin isn't; with its plan, it's readable."),
      t("Weather in KL", "Today's forecast widget", "deco", false, "dd-question", "Nothing to do with being on track."),
    ],
    lesson: "dd-detail",
  },
  {
    id: "warehouse",
    reader: "Warehouse supervisor, start of shift",
    question: "Which orders are at risk of missing today's dispatch?",
    tiles: [
      t("Orders not yet picked, by cut-off time", "Count per cut-off: 11am, 2pm, 5pm", "chart", true, "dd-question", "Exactly what's at risk and by when."),
      t("Animated orders counter", "Big rolling number of orders this year", "deco", false, "dd-decoration", "A year's total, animated, tells the supervisor nothing about today."),
      t("At-risk orders list", "Top 20 oldest unpicked orders", "table", true, "dd-question", "The short list they'll actually act on: 20, not 2,000."),
      t("All open orders", "Table of 1,900 orders, every column", "table", false, "dd-detail", "The supervisor can't use 1,900 rows at 7am. The at-risk list covers it."),
      t("Picked yesterday vs plan", "8,940 picked, plan 9,000", "kpi", true, "dd-context", "Yesterday against plan tells them whether they start behind."),
    ],
    lesson: "dd-detail",
  },
  {
    id: "marketing",
    reader: "Marketing manager",
    question: "Which campaign should get more budget next month?",
    tiles: [
      t("Cost per new customer by campaign", "Bars per campaign, cheapest first", "chart", true, "dd-question", "The comparison the budget decision rests on."),
      t("Impressions by campaign", "Bars of ad impressions", "chart", false, "dd-question", "Impressions aren't customers. Big numbers, but not the question."),
      t("New customers by campaign", "Table: campaign, new customers, spend", "table", true, "dd-context", "Volume next to cost: a cheap campaign that brings 12 customers may not scale."),
      t("Cost per new customer (tile per campaign)", "Six tiles repeating the bar chart", "kpi", false, "dd-duplicate", "Six tiles repeating the bar chart's numbers."),
      t("Brand mascot", "Cartoon mascot waving", "deco", false, "dd-decoration", "Charming, and no help with the budget."),
    ],
    lesson: "dd-duplicate",
  },
  {
    id: "hr",
    reader: "HR business partner",
    question: "Which teams are losing people faster than usual?",
    tiles: [
      t("Leavers per 100 staff by team, vs last year", "Bars with last year's marker", "chart", true, "dd-question", "Rate per 100 makes teams of different sizes comparable; last year makes 'faster than usual' visible."),
      t("Headcount gauge", "Dial: 1,240 staff", "deco", false, "dd-decoration", "A single headcount in a dial; not the question."),
      t("Leavers this quarter", "38, last year same quarter 29", "kpi", true, "dd-context", "The total with its comparison."),
      t("Every leaver, with reasons", "Table of names and exit-interview text", "table", false, "dd-detail", "Personal detail that belongs in a restricted drill-down, not on the front page."),
      t("Leavers by team (pie)", "Pie of the same leaver counts", "chart", false, "dd-duplicate", "Repeats the counts, as a pie, without the per-100 rate or last year."),
    ],
    lesson: "dd-context",
  },
  {
    id: "ops-energy",
    reader: "Factory manager",
    question: "Is energy use per unit made going up?",
    tiles: [
      t("kWh per unit, last 12 months", "Line with the yearly average", "chart", true, "dd-question", "The trend in exactly the measure asked about."),
      t("Total kWh this month", "412,000 kWh, last year 398,000", "kpi", true, "dd-context", "Context: total use and last year, which together with output explains the trend."),
      t("Plant 3D model", "Rotating 3D drawing of the factory", "deco", false, "dd-decoration", "Impressive and heavy to load; no information about energy."),
      t("Every meter reading", "Table of 15-minute readings", "table", false, "dd-detail", "Thousands of readings bury the trend; link them for engineers."),
      t("kWh per unit tile", "1.84 kWh (the line's last point)", "kpi", false, "dd-duplicate", "The latest point of the line, repeated."),
    ],
    lesson: "dd-decoration",
  },
  {
    id: "finance-cash",
    reader: "Finance director, weekly",
    question: "Will we have enough cash over the next eight weeks?",
    tiles: [
      t("Cash forecast, 8 weeks, with the minimum balance line", "Line with a red line at RM 2m", "chart", true, "dd-question", "Shows directly if and when cash dips below the minimum."),
      t("Cash today", "RM 6.3m, minimum RM 2m", "kpi", true, "dd-context", "Today's balance with the floor that matters."),
      t("Largest payments due", "Top 10 payments in the next 8 weeks", "table", true, "dd-question", "What drives the dips, and what could be moved."),
      t("Every bank transaction this year", "Table of 52,000 rows", "table", false, "dd-detail", "History in full; the question is about the next eight weeks."),
      t("Cash today (gauge)", "Dial showing RM 6.3m", "deco", false, "dd-duplicate", "The same number as the tile, as a dial."),
      t("Stock price ticker", "Scrolling share prices", "deco", false, "dd-question", "Moving, distracting and unrelated to cash."),
    ],
    lesson: "dd-question",
  },
];
