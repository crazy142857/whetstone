// Data strategy: a data product canvas, one page a team fills in before
// building a dashboard, model or dataset. Each round shows a team's canvas;
// pick the gap that will sink it, or say it's ready. Made-up company.

const canvas = (user, decision, data, measure, owner) => ({
  columns: ["box", "what the team wrote"],
  rows: [
    ["Who uses it", user],
    ["Decision it helps", decision],
    ["Data it needs", data],
    ["How we'll know it worked", measure],
    ["Who looks after it", owner],
  ],
});

const GAME = {
  slug: "product-canvas",
  name: "Data Product Canvas",
  pillar: "strategy",
  blurb:
    "Five boxes on one page: who uses it, what they decide, the data, how you'll know it worked, and who looks after it. Spot the empty or wishful box before the team spends a quarter building.",
  intro:
    "A data product is anything a team builds for others to use again and again: a dashboard, a model, a cleaned-up dataset. Many die quietly six months later, and the reason was usually visible on day one: nobody in particular would use it, it didn't change a decision, the data didn't exist, success was 'people like it', or nobody owned it after launch. Each round is a team's canvas; find the box that will sink it, or say it's ready.",
  how: [
    "Each round: a team's one-page canvas for something they want to build.",
    "Pick the gap that will sink it, or say it's ready to build.",
    "100 points for the right call. The reveal says what to fix.",
  ],
  question: "What will sink this?",
  noneLabel: "Ready to build",
  lessons: {
    "dp-user": {
      title: "Name the people, not 'everyone'",
      summary:
        "'All managers' or 'the business' is nobody. A product built for everyone fits no one's work, and nobody notices when it stops being used.",
      defend: "Name a first group of real users (a team, a role) and talk to three of them before building.",
    },
    "dp-decision": {
      title: "It has to change a decision",
      summary:
        "'Visibility' and 'insights' aren't decisions. If nobody would act differently after seeing it, it's a report people glance at, then stop opening.",
      defend: "Write the decision as 'With this, <who> will decide <what> <how often>.'",
    },
    "dp-data": {
      title: "Check the data exists before you promise",
      summary:
        "A canvas that needs data nobody collects, or data that sits with a partner who hasn't agreed to share it, is a plan to build a collection system first.",
      defend: "For each data source, name where it lives today and who can give it to you.",
    },
    "dp-measure": {
      title: "Success has to be measurable",
      summary:
        "'Users find it useful' can't be checked. Usage, the decision made faster, or money saved can, and they tell you when to stop.",
      defend: "Pick one number you'll check three months after launch, and what result would mean switching it off.",
    },
    "dp-owner": {
      title: "Someone looks after it after launch",
      summary:
        "Projects end; products don't. Without an owner, definitions drift, a source changes and nobody fixes it, and trust goes.",
      defend: "Name the team that owns it after launch, with time in their plan for it.",
    },
    "dp-ready": {
      title: "A canvas that holds up",
      summary:
        "Named users, a real decision, data that exists, a number to check and an owner after launch: build it small, put it in front of those users, and check the number.",
      defend: "Keep the canvas, and revisit it at the three-month check.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "exec-dash",
      source: "Proposal: company dashboard",
      situation: "A team wants to build a company-wide dashboard. This is their one-page canvas.",
      table: canvas("Everyone in the company", "Better visibility of performance", "Sales, finance and HR systems", "Number of page views", "Data team"),
      options: [
        { t: "'Everyone' and 'better visibility' mean no one in particular, deciding nothing in particular", right: true },
        { t: "The data team is too small to own it" },
        { t: "Three systems is too many" },
      ],
      why: "Page views will start high and fall. Pick one group (say, regional managers) and the decision they make each week.",
      lesson: "dp-user",
    },
    {
      id: "insight-hub",
      source: "Proposal: insights hub",
      situation: "A team wants to build an insights hub. This is their one-page canvas.",
      table: canvas("Store managers (42)", "Gain insights into customers", "Loyalty card transactions", "Weekly active store managers", "Retail analytics team"),
      options: [
        { t: "42 users is too few" },
        { t: "'Gain insights' isn't a decision: what will managers do differently?", right: true },
        { t: "Loyalty data is the wrong source" },
      ],
      why: "Name the decision, e.g. which products to reorder or which promotions to run in their store each week. Then build for that.",
      lesson: "dp-decision",
    },
    {
      id: "churn-model",
      source: "Proposal: churn prediction",
      situation: "A team wants to build a churn prediction model. This is their one-page canvas.",
      table: canvas("Account managers (12)", "Which accounts to call each week", "Customer support tickets, usage logs, contract dates", "Customers kept among those called vs not called", "Customer success team"),
      options: [
        { t: "Contract dates aren't useful" },
        { t: "Account managers won't use it" },
        { t: "Twelve account managers is too few to be worth it" },
      ],
      why: "A clear user, decision, measure (with a comparison) and owner. Twelve people making a weekly call on which accounts to save is plenty to be worth it. It's ready.",
      lesson: "dp-ready",
    },
    {
      id: "supplier-risk",
      source: "Proposal: supplier risk score",
      situation: "A team wants to build a supplier risk score. This is their one-page canvas.",
      table: canvas("Buyers in procurement (8)", "Which suppliers to put on watch each month", "Suppliers' monthly financial statements", "Late deliveries from watched suppliers vs others", "Procurement analyst"),
      options: [
        { t: "Buyers don't need a risk score" },
        { t: "A monthly watch list is too frequent" },
        { t: "Suppliers don't send monthly financials; nobody has asked them", right: true },
      ],
      why: "The model depends on data that doesn't exist yet. Either negotiate it into contracts first, or start with what you have (delivery history, payment terms).",
      lesson: "dp-data",
    },
    {
      id: "weather-sales",
      source: "Proposal: weather-driven stock",
      situation: "A team wants to build weather-driven stock planning. This is their one-page canvas.",
      table: canvas("Warehouse planners (5)", "How much of each product to move to which store, weekly", "Store sales history, and a partner's 14-day local weather forecast (not yet agreed)", "Stock-outs and leftover stock, before vs after", "Supply chain analytics"),
      options: [
        { t: "The weather data depends on a partner who hasn't agreed to share it", right: true },
        { t: "Planners don't need weather" },
        { t: "Stock-outs can't be measured" },
      ],
      why: "Everything else is solid. Secure the data deal (or a public forecast source) before building on it.",
      lesson: "dp-data",
    },
    {
      id: "useful",
      source: "Proposal: pricing tool",
      situation: "A team wants to build a pricing tool. This is their one-page canvas.",
      table: canvas("Sales reps in the projects team (15)", "What discount to offer on large quotes", "Past quotes, win/loss, margins", "Reps tell us they find it useful", "Commercial excellence team"),
      options: [
        { t: "Past quotes don't show discounts" },
        { t: "Sales reps shouldn't decide discounts" },
        { t: "'Find it useful' can't be checked; measure margin or win rate on quotes that used it", right: true },
      ],
      why: "Reps will say yes to be polite. Compare margin and win rate on quotes priced with the tool against those without.",
      lesson: "dp-measure",
    },
    {
      id: "nps-dash",
      source: "Proposal: service dashboard",
      situation: "A team wants to build a service dashboard. This is their one-page canvas.",
      table: canvas("Service centre supervisors (6)", "Which agents need coaching this week", "Call recordings scores, customer survey results", "Supervisors like the new layout", "Service operations team"),
      options: [
        { t: "Liking the layout isn't success; check whether coached agents' scores improve", right: true },
        { t: "Six supervisors is too few" },
        { t: "Survey results are too slow" },
      ],
      why: "The point is better coaching. Track scores of the agents picked for coaching before and after.",
      lesson: "dp-measure",
    },
    {
      id: "project-team",
      source: "Proposal: installer scheduling",
      situation: "A team wants to build an installer scheduling tool. This is their one-page canvas.",
      table: canvas("Installation schedulers (4)", "Which installer goes to which job each day", "Job bookings, installer skills and locations", "Travel time per job, before vs after", "The project team (disbands after launch)"),
      options: [
        { t: "Travel time is the wrong measure" },
        { t: "Schedulers won't trust it" },
        { t: "Nobody looks after it once the project team disbands", right: true },
      ],
      why: "Skills, areas and job types will change. Name the team who owns it after launch (likely operations) before building.",
      lesson: "dp-owner",
    },
    {
      id: "intern",
      source: "Proposal: marketing dataset",
      situation: "A team wants to build a marketing dataset. This is their one-page canvas.",
      table: canvas("Campaign managers (7)", "Which customer segment to target in each campaign", "CRM, web visits, past campaign results", "Campaign response rate, before vs after", "Summer intern (leaves in August)"),
      options: [
        { t: "Web visits can't be linked to customers" },
        { t: "The owner leaves in August; who keeps it running?", right: true },
        { t: "Response rate is the wrong measure" },
      ],
      why: "The intern can build it, but the dataset needs an owner who'll be here when a source changes in October.",
      lesson: "dp-owner",
    },
    {
      id: "arrears",
      source: "Proposal: overdue payments list",
      situation: "A team wants to build an overdue payments list. This is their one-page canvas.",
      table: canvas("Credit control team (3)", "Which overdue customers to chase first, daily", "Invoices and payments from the finance system", "Days to collect, before vs after", "Finance systems team"),
      options: [
        { t: "Three people don't need a product" },
        { t: "Daily is too often" },
        { t: "Finance data isn't reliable enough" },
      ],
      why: "Named users, a daily decision, data that exists, a measurable result and an owner. Small, clear and ready.",
      lesson: "dp-ready",
    },
    {
      id: "leaders",
      source: "Proposal: leadership pack",
      situation: "A team wants to build a leadership pack. This is their one-page canvas.",
      table: canvas("The leadership team and anyone interested", "Keep leaders informed", "Everything we have", "Leaders read it", "Data team"),
      options: [
        { t: "Leaders don't read reports" },
        { t: "The data team should not own it" },
        { t: "'Anyone interested' and 'everything we have': it's for no one in particular", right: true },
      ],
      why: "Start with the three decisions the leadership team makes every month and the people who prepare them; build for that.",
      lesson: "dp-user",
    },
    {
      id: "forecast-tool",
      source: "Proposal: demand forecast",
      situation: "A team wants to build a demand forecast. This is their one-page canvas.",
      table: canvas("Category managers (9)", "Something about forecasting", "Sales history by product and store", "Forecast error, before vs after", "Demand planning team"),
      options: [
        { t: "Forecast error is the wrong measure" },
        { t: "Sales history is too short" },
        { t: "'Something about forecasting' isn't a decision: what will category managers decide with it?", right: true },
      ],
      why: "Write it out: e.g. how much of each product to order per store, every fortnight. Then the forecast's level and timing follow.",
      lesson: "dp-decision",
    },
  ],
};

export default GAME;
