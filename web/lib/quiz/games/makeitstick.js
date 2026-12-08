// Data strategy: building it is the easy half. Getting a dashboard,
// model or data product used, owned and kept alive is the hard half.

const GAME = {
  slug: "make-it-stick",
  name: "Make It Stick",
  pillar: "strategy",
  blurb:
    "The dashboard launched to applause and nobody opened it again. Pick the moves that get data work adopted, owned and kept useful after the launch.",
  intro:
    "Many data projects succeed technically and fail anyway: nobody owns them, they sit outside the way people work, or they launch to everyone at once and fall apart. Treating data work as a product (an owner, real users, a small start, and adoption you actually measure) is most of the cure. Each round is a data initiative in trouble. Pick the move that makes it stick.",
  how: [
    "Each round: a data initiative and how it's going.",
    "Pick the move most likely to get it used and kept useful.",
    "100 points for the right call. The reveal explains why.",
  ],
  question: "What's the best move?",
  lessons: {
    "product-owner": {
      title: "Every data product needs an owner",
      summary:
        "A dashboard or dataset with no named owner decays: definitions drift, bugs go unfixed, and nobody decides what to add or retire.",
      defend: "Name one owner for each data product, responsible for its quality, its users and its roadmap, before it launches.",
    },
    "pilot-first": {
      title: "Start with one team, then grow",
      summary:
        "A launch to the whole company multiplies every early problem. One willing team finds the problems cheaply and becomes the success story others believe.",
      defend: "Pilot with one team that has a real need, fix what they find, then roll out with their results.",
    },
    "fit-workflow": {
      title: "Put it where the work happens",
      summary:
        "People don't add a new place to check. Insights that arrive inside the tool or meeting they already use get acted on; a separate portal gets forgotten.",
      defend: "Deliver the number into the existing workflow: the CRM screen, the weekly meeting, the morning email, the planning sheet.",
    },
    "train-users": {
      title: "People need to trust and understand it",
      summary:
        "A tool people don't understand is a tool they don't trust. Short, practical training on their own questions does more than a manual.",
      defend: "Run short sessions on the questions each team actually asks, and keep a named person they can ask.",
    },
    "measure-adoption": {
      title: "Measure use, not launch",
      summary:
        "Launch day says nothing about value. Weekly active users, repeat use and the decisions made with it show whether it's working.",
      defend: "Track who uses it each week and what they decided with it, and review that monthly with the owner.",
    },
    "listen-to-users": {
      title: "Let users shape what comes next",
      summary:
        "The next feature should come from what users struggle with, not the loudest request or the team's favourite idea.",
      defend: "Watch a few users work with it, collect what slows them down, and prioritise by how many users it affects.",
    },
  },
  scenarios: [
    {
      id: "orphan-dashboard",
      source: "Sales dashboard, a year on",
      situation:
        "The sales dashboard was built by a contractor who has left. Two regions now define 'active customer' differently in it, a broken chart has been reported three times, and nobody knows who can fix it.",
      options: [
        { t: "Rebuild it from scratch with a new contractor" },
        { t: "Name an owner in the sales ops team, responsible for its definitions, fixes and changes", right: true },
        { t: "Add a disclaimer that the numbers may be wrong" },
      ],
      why: "The symptoms (drifting definitions, unfixed bugs, nobody to ask) all come from having no owner. A rebuild without an owner decays the same way. Naming someone accountable is the cheapest fix.",
      lesson: "product-owner",
    },
    {
      id: "big-bang",
      source: "Forecasting tool rollout plan",
      situation:
        "A new demand forecasting tool is ready. The plan is to switch all 14 regional planning teams over next month and retire the spreadsheets the same day.",
      options: [
        { t: "Go ahead: one switch-over is simpler" },
        { t: "Delay until the tool is perfect" },
        { t: "Start with one or two regions that want it, run it alongside their spreadsheets, then expand", right: true },
      ],
      why: "Switching 14 teams at once means every early bug hits everyone at month-end, with no fallback. A pilot with willing regions finds the problems while spreadsheets still work, and their results persuade the rest. Waiting for perfect never ends.",
      lesson: "pilot-first",
    },
    {
      id: "separate-portal",
      source: "Churn risk scores",
      situation:
        "The data team built a churn-risk score for every customer, shown on a new web portal. Account managers spend their day in the CRM. Three months in, the portal has 4 regular users out of 60.",
      options: [
        { t: "Show the risk score on each customer's page in the CRM", right: true },
        { t: "Send a reminder email about the portal" },
        { t: "Make the portal look nicer" },
      ],
      why: "Account managers live in the CRM, and a separate portal adds a step to their day. Putting the score on the customer page they already open puts it in front of all 60 at the moment they decide what to do.",
      lesson: "fit-workflow",
    },
    {
      id: "meeting-slot",
      source: "Weekly operations metrics",
      situation:
        "Store operations has a new metrics dashboard, but decisions are still made from gut feel in the Monday meeting.",
      options: [
        { t: "Make the dashboard the first item of the Monday meeting, walked through by the ops lead", right: true },
        { t: "Add more metrics to the dashboard" },
        { t: "Require managers to log in daily" },
      ],
      why: "The Monday meeting is where decisions happen. Putting the dashboard on its agenda, led by someone the managers respect, puts the numbers where the decisions are. Mandatory logins produce visits, not decisions.",
      lesson: "fit-workflow",
    },
    {
      id: "dont-trust",
      source: "Self-service analytics",
      situation:
        "Finance was given self-service access to the warehouse. Most still email the data team for numbers, saying they 'don't trust' what they get themselves.",
      options: [
        { t: "Remove their access since nobody uses it" },
        { t: "Run short sessions on finance's own top questions, with a named data person they can ask", right: true },
        { t: "Send them the full data dictionary" },
      ],
      why: "Distrust usually means 'I don't know which table or filter is right'. Training on their own questions (month-end revenue, cost centre spend) with a person to ask builds confidence. A 200-page dictionary doesn't answer 'which one do I use?'.",
      lesson: "train-users",
    },
    {
      id: "launch-metric",
      source: "Quarterly review",
      situation:
        "The data team reports its success as '12 dashboards launched this quarter'. The COO asks whether any of them made a difference.",
      options: [
        { t: "Launch more dashboards next quarter" },
        { t: "Count total page views since launch" },
        { t: "Report weekly active users per dashboard and the decisions each one supported", right: true },
      ],
      why: "Launches measure the team's output, not value. Weekly active users show whether people come back, and the decisions made with each one answer the COO. Total page views mostly measure launch-day curiosity.",
      lesson: "measure-adoption",
    },
    {
      id: "usage-drop",
      source: "Inventory dashboard",
      situation:
        "Weekly users of the inventory dashboard went from 45 to 12 over three months. The owner wants to add five new charts to win people back.",
      options: [
        { t: "Add the five charts" },
        { t: "Ask a few of the people who stopped using it why, and watch a couple of current users work", right: true },
        { t: "Retire it immediately" },
      ],
      why: "Before adding anything, find out why 33 people stopped: maybe it's slow, the numbers lag a day, or a filter is confusing. New charts might add to the problem. Talking to a handful of people takes an afternoon.",
      lesson: "listen-to-users",
    },
    {
      id: "loudest-request",
      source: "Backlog planning",
      situation:
        "A senior director demands a new 3D chart for the board pack. Meanwhile, 30 analysts say the dataset they use daily takes 4 minutes to load.",
      options: [
        { t: "Fix the load time first: it slows 30 people every day", right: true },
        { t: "Build the 3D chart: the director is senior" },
        { t: "Do both at the same time" },
      ],
      why: "4 minutes a day for 30 analysts is about 2 hours of waiting every day (30 x 4 = 120 minutes). Prioritising by how many users a fix helps and how often puts the load time first. (A 3D chart is also usually harder to read; offer the director a clear 2D version.)",
      lesson: "listen-to-users",
    },
    {
      id: "model-handover",
      source: "Pricing model",
      situation:
        "A data scientist built a pricing model that the commercial team uses. She's moving to another project next month. Nobody else understands it.",
      options: [
        { t: "Hope it keeps working" },
        { t: "Agree who owns it from next month, with a handover, a short runbook and a monitoring check", right: true },
        { t: "Switch it off when she leaves" },
      ],
      why: "A model in use with no owner will drift without anyone noticing, and prices will be set on stale predictions. A named owner, a handover, a runbook and a monitoring check keep it safe to rely on.",
      lesson: "product-owner",
    },
    {
      id: "pilot-results",
      source: "Pilot wrap-up",
      situation:
        "The northern region piloted a new stock-ordering tool for two months: stock-outs fell 18% and they want to keep it. Other regions are sceptical.",
      options: [
        { t: "Have the northern planners present their results and how they use it to the other regions", right: true },
        { t: "Mandate the tool for every region tomorrow" },
        { t: "Run another two-month pilot in the same region" },
      ],
      why: "Peers showing real results (an 18% drop in stock-outs) on their own work persuade sceptics better than a mandate. They can also share the tips and fixes they learned, which makes the wider rollout smoother.",
      lesson: "pilot-first",
    },
    {
      id: "training-once",
      source: "Six months after training",
      situation:
        "Everyone had a two-hour training on the new reporting tool at launch. Six months later, new joiners have never been trained and old hands have forgotten most of it.",
      options: [
        { t: "Repeat the two-hour session once a year" },
        { t: "Short how-to videos for common questions, an onboarding session for new joiners, and monthly drop-in help", right: true },
        { t: "Stop training: people will figure it out" },
      ],
      why: "One-off training fades and misses everyone who joins later. Short how-tos for the questions people actually have, onboarding for new joiners and a regular drop-in keep skills in step with the team as it changes.",
      lesson: "train-users",
    },
  ],
};

export default GAME;
