// Data strategy: deciding what data work is worth doing. Requests from a
// made-up company; the right call starts from the decision, not the tool.

const GAME = {
  slug: "worth-it",
  name: "Worth Building?",
  pillar: "strategy",
  blurb:
    "Forty dashboard requests, two analysts. Someone wants an AI strategy by Friday. Pick the data work that changes a decision, and politely park the rest.",
  intro:
    "A data team never runs out of requests. Data strategy is mostly choosing: which work changes a decision, what to stop, what to fix first, and when good enough is enough. Each round is a request or a plan. Make the call a good head of data would.",
  how: [
    "Each round: a request, a plan or a priority question.",
    "Pick the response that leads to better decisions, not more output.",
    "100 points for the best call. The reveal says why the others fall short.",
  ],
  question: "What's the best call?",
  lessons: {
    "decision-first": {
      title: "Start from the decision",
      summary:
        "A dashboard nobody acts on is a cost. Requests framed as \"we need a dashboard of X\" often hide the real question: what decision is this for, and what would change if the number moved?",
      defend: "Ask which decision the work supports and what action follows each answer. If nothing would change, don't build it yet.",
    },
    "value-effort": {
      title: "Value against effort",
      summary:
        "Requests arrive in order of who asks loudest. Ranking by value to the business against effort finds the quick wins and the work that should wait.",
      defend: "Score requests on the value of the decision they support and the effort they need. Do high-value, low-effort work first.",
    },
    "foundations": {
      title: "Fix the foundations first",
      summary:
        "Advanced analytics and AI on data nobody trusts produce confident wrong answers. If basic numbers are disputed, the first project is usually making them right.",
      defend: "Make sure the core data (customers, products, sales) is accurate and agreed before building on top of it.",
    },
    "stop-doing": {
      title: "Stop things too",
      summary:
        "Every report, pipeline and dashboard needs looking after. Teams that only add work end up maintaining dozens of things nobody uses, with no time for new work.",
      defend: "Check usage regularly and retire reports nobody opens. Ask owners before turning off, and archive rather than delete.",
    },
    "good-enough": {
      title: "Good enough to decide",
      summary:
        "The last 5% of precision often costs more than the rest. A decision that would be the same at 90% confidence doesn't need a six-week study.",
      defend: "Ask how precise the answer needs to be for the decision, and stop when more precision wouldn't change it.",
    },
    "buy-build": {
      title: "Buy the commodity, build the edge",
      summary:
        "Building your own version of standard tools (dashboards, data loaders, forms) uses scarce skills on problems others have solved. Building is worth it where the work is your advantage.",
      defend: "Buy or use existing tools for standard needs. Build where the problem is specific to your business and gives an edge.",
    },
  },
  scenarios: [
    {
      id: "dashboard-request",
      source: "Request from Operations",
      situation:
        "Operations asks for \"a dashboard with every KPI for the warehouse, updated hourly\". The team estimates three weeks.",
      options: [
        { t: "Build it: Operations is a key stakeholder" },
        { t: "Ask which decisions they make each day and week, and start with the numbers behind those", right: true },
        { t: "Give them read access to the warehouse to build their own" },
      ],
      why: "\"Every KPI\" usually means nobody has chosen. Finding the two or three decisions they actually make (staffing tomorrow's shift, chasing late suppliers) gives a smaller, faster build that gets used.",
      lesson: "decision-first",
    },
    {
      id: "no-action",
      source: "Exec request",
      situation:
        "An executive wants a weekly report of website visitors by country. Asked what she'd do if one country jumped or dropped, she says \"nothing really, it's interesting\".",
      options: [
        { t: "Build it anyway: executives get what they ask for" },
        { t: "Build it and email it daily instead" },
        { t: "Offer a one-off look now, and park the weekly report until there's a decision it supports", right: true },
      ],
      why: "If no answer would change an action, a recurring report is ongoing cost with no return. A one-off satisfies the curiosity; the weekly report can come back when a decision needs it.",
      lesson: "decision-first",
    },
    {
      id: "backlog",
      source: "Planning meeting",
      situation: "Two analysts, one quarter. Which request goes first?",
      table: {
        columns: ["request", "value", "effort"],
        rows: [
          ["Fix stock-out alerts for top 50 products", "High", "1 week"],
          ["Redesign the CEO's dashboard colours", "Low", "1 week"],
          ["Customer lifetime value model", "High", "8 weeks"],
          ["Archive 2015 data", "Low", "2 weeks"],
        ],
      },
      options: [
        { t: "Customer lifetime value model: it's the most strategic" },
        { t: "The CEO's dashboard: keep leadership happy" },
        { t: "Stock-out alerts: high value for a week's work", right: true },
      ],
      why: "High value for low effort goes first: a week's work that prevents lost sales. The lifetime value model may be next, as a bigger planned project. Colours and archiving can wait.",
      lesson: "value-effort",
    },
    {
      id: "ai-on-bad-data",
      source: "Board offsite",
      situation:
        "The board wants an AI demand forecast next quarter. Today, sales, finance and the warehouse each report different monthly unit sales.",
      options: [
        { t: "Start the AI project now to show progress" },
        { t: "First agree and fix one trusted sales history, then forecast from it", right: true },
        { t: "Forecast from each team's numbers and average them" },
      ],
      why: "A forecast trained on disputed sales history inherits the disputes, and nobody will trust its output. Agreeing one sales history is the first milestone of the AI project, not a delay to it.",
      lesson: "foundations",
    },
    {
      id: "unused-reports",
      source: "Report server",
      situation:
        "The team maintains 140 scheduled reports. Usage logs show 61 haven't been opened in six months, and two analysts spend a day a week fixing broken ones.",
      options: [
        { t: "Tell report owners about the 61, then switch them off and archive them", right: true },
        { t: "Keep them all: someone might need them" },
        { t: "Delete the 61 without telling anyone" },
      ],
      why: "Unused reports still break, refresh and need fixing. Retiring them frees a lot of the weekly maintenance day. Telling owners first, and archiving rather than deleting, makes it safe to undo.",
      lesson: "stop-doing",
    },
    {
      id: "precision",
      source: "Pricing question",
      situation:
        "Should the company raise blind prices by 3%? A quick analysis of past price changes shows sales barely moved. The analyst proposes a six-week study to estimate the effect more exactly.",
      facts: ["Even the most pessimistic estimate from the quick analysis says the rise would increase profit."],
      options: [
        { t: "Run the six-week study first" },
        { t: "Run a controlled price test in all stores for a year" },
        { t: "Decide now: every plausible estimate points the same way; monitor sales after the change", right: true },
      ],
      why: "When even the worst-case estimate gives the same decision, more precision won't change it. Decide, and watch the results to catch a surprise. Save long studies for close calls.",
      lesson: "good-enough",
    },
    {
      id: "close-call",
      source: "Store opening",
      situation:
        "Whether to open a new store depends on footfall. A rough estimate says the store breaks even at 2,000 visitors a week and expects 1,900 to 2,300.",
      options: [
        { t: "Decide now on the rough estimate" },
        { t: "Gather better footfall data first: the range straddles break-even", right: true },
        { t: "Open it: the midpoint is above break-even" },
      ],
      why: "Here the decision flips within the range of the estimate, so extra precision is worth paying for. Good-enough depends on the decision: this one is close.",
      lesson: "good-enough",
    },
    {
      id: "build-bi",
      source: "Developer proposal",
      situation:
        "A developer wants to build an in-house dashboard tool because the company's BI tool \"is too expensive\". It would take about four months.",
      options: [
        { t: "Build it: owning the tool saves licence fees" },
        { t: "Compare the licence cost with four months of developer time plus ongoing upkeep, and almost always keep buying", right: true },
        { t: "Switch to spreadsheets" },
      ],
      why: "Dashboard tools are a commodity. Four months of a developer plus years of maintenance usually costs more than licences, and the result has fewer features. Spend build effort on what's specific to the business.",
      lesson: "buy-build",
    },
    {
      id: "build-edge",
      source: "Operations idea",
      situation:
        "Installers waste hours between jobs. No product fits the company's mix of measuring visits, installs and repairs across Klang Valley traffic.",
      options: [
        { t: "Wait for a vendor to build one" },
        { t: "Ask installers to plan their own routes" },
        { t: "Build a scheduling model on the company's own job and travel data", right: true },
      ],
      why: "This problem is specific to the business, and doing it well is a real advantage: more jobs per installer per day. That's where building is worth it.",
      lesson: "buy-build",
    },
    {
      id: "data-for-data",
      source: "Strategy draft",
      situation:
        "A draft data strategy lists goals like \"collect all data\", \"become data-driven\" and \"build a data lake\", with no link to business goals.",
      options: [
        { t: "Approve it: these are standard data goals" },
        { t: "Rewrite it around three or four business goals and the decisions and data each needs", right: true },
        { t: "Add more technologies to the list" },
      ],
      why: "A data strategy is a means to business goals: grow repeat sales, cut stock-outs, reduce installation delays. Starting from those tells you which data and tools matter. \"Collect everything\" has no way to say no.",
      lesson: "decision-first",
    },
    {
      id: "quick-win-trust",
      source: "New head of data",
      situation:
        "A new head of data has two options for her first month: a flashy churn prediction model, or fixing the daily sales report that is wrong every Monday.",
      options: [
        { t: "Fix the Monday sales report first", right: true },
        { t: "The churn model: it shows what data can do" },
        { t: "Do both at half speed" },
      ],
      why: "A report everyone uses being wrong every week undermines trust in everything the team produces, including a churn model. Fixing it is quick, visible and makes later work believable.",
      lesson: "foundations",
    },
  ],
};

export default GAME;
