// Data strategy: the data team has more requests than people. Each round
// is a choice between requests; pick what to do first, and why. Made-up
// company, teams and numbers.

const GAME = {
  slug: "prioritise-it",
  name: "Prioritise It",
  pillar: "strategy",
  blurb:
    "The CEO's dashboard, a fix that saves finance two days a month, a model nobody asked for. The data team can't do everything this quarter. Pick what goes first, and say why.",
  intro:
    "A data team always has more requests than people. The loudest request, the most interesting one and the one from the most senior person aren't necessarily the most valuable. Each round puts two or three pieces of work side by side. Pick what to do first.",
  how: [
    "Each round: a few requests with their value, effort and who's asking.",
    "Pick what to do first, for the right reason.",
    "100 points for the right call. The reveal does the sums.",
  ],
  question: "What should the team do first?",
  lessons: {
    "prio-value-effort": {
      title: "Value for the effort",
      summary:
        "Compare what each request is worth with what it costs. A small fix that saves many hours every month often beats a big project with a vague payoff.",
      defend: "Estimate value and effort for each request in the same units (hours, ringgit) and start with the best ratio.",
    },
    "prio-decision": {
      title: "Which decision will it change?",
      summary:
        "Work is valuable when it changes a decision. A report nobody acts on is worth nothing, however polished.",
      defend: "Ask who will decide what differently with it, and prioritise work with a clear decision attached.",
    },
    "prio-foundations": {
      title: "Fix the foundation that blocks many",
      summary:
        "Some work isn't exciting but unblocks lots of other work: a trusted customer table, a broken pipeline, a missing definition.",
      defend: "Prioritise shared foundations that several requests depend on before building on top.",
    },
    "prio-risk": {
      title: "Risk jumps the queue",
      summary:
        "Exposed personal data, a regulatory deadline or a wrong number in published accounts can't wait for the roadmap.",
      defend: "Handle legal, security and accuracy risks first, then go back to the value-for-effort order.",
    },
    "prio-say-no": {
      title: "Saying 'not now' clearly",
      summary:
        "Every yes is a no to something else. Saying 'not this quarter, because...' with the trade-off visible is kinder than a yes that never gets done.",
      defend: "Keep a visible ranked list and explain what would have to drop for a new request to come in.",
    },
  },
  scenarios: [
    {
      id: "finance-recon",
      source: "Quarter planning",
      situation: "A: an automated reconciliation that saves finance two days every month (about 2 weeks of effort). B: a new executive dashboard with no specific decisions attached (about 6 weeks).",
      options: [
        { t: "A first: 24 days saved a year for 2 weeks' work, and B needs a decision attached first", right: true },
        { t: "B first: executives asked" },
        { t: "Do both at half speed" },
      ],
      why: "A saves 2 days × 12 months = 24 working days a year for 10 days' effort, paying back in under six months. B costs three times as much and changes no named decision yet.",
      lesson: "prio-value-effort",
    },
    {
      id: "small-wins",
      source: "Backlog",
      situation: "Three small fixes (each a day) would stop three weekly manual exports, each taking someone 2 hours. A 'customer 360' project would take the quarter.",
      options: [
        { t: "Customer 360: it's strategic" },
        { t: "The three small fixes first, then plan customer 360 properly", right: true },
        { t: "Neither: wait for more requests" },
      ],
      why: "Three days of work saves 3 × 2 hours × 52 weeks = 312 hours a year. Do them now; they barely dent the quarter.",
      lesson: "prio-value-effort",
    },
    {
      id: "pretty-report",
      source: "Marketing",
      situation: "Marketing wants a weekly report of social media followers. Asked what they'll do differently based on it, they aren't sure. Sales wants churn alerts to decide whom account managers call each week.",
      options: [
        { t: "The follower report: it's quick" },
        { t: "Neither: both are 'nice to have'" },
        { t: "Churn alerts: they drive a weekly decision about whom to call", right: true },
      ],
      why: "Churn alerts change who gets called every week. The follower report has no decision attached yet; ask what action it would trigger before building it.",
      lesson: "prio-decision",
    },
    {
      id: "forecast-unused",
      source: "Operations",
      situation: "The team could improve the demand forecast's accuracy from 85% to 88%. Operations currently orders stock by gut feel and doesn't look at the forecast.",
      options: [
        { t: "Improve the forecast: better accuracy is always good" },
        { t: "First work with operations so the forecast is used in ordering", right: true },
        { t: "Replace the forecast with a new model" },
      ],
      why: "A more accurate forecast that nobody uses changes nothing. Getting the existing one into the ordering decision is worth far more than 3 points of accuracy.",
      lesson: "prio-decision",
    },
    {
      id: "customer-table",
      source: "Planning",
      situation: "Four requests (churn, lifetime value, segmentation, the CRM sync) all need a clean customer table. Today each analyst de-duplicates customers their own way.",
      options: [
        { t: "Build one trusted customer table first, then the four on top of it", right: true },
        { t: "Start on churn: it's the most urgent" },
        { t: "Let each project clean customers its own way" },
      ],
      why: "Four projects each cleaning customers differently means four answers to 'how many customers?'. One shared table done once unblocks all four and makes them agree.",
      lesson: "prio-foundations",
    },
    {
      id: "flaky-pipeline",
      source: "Data engineering",
      situation: "The orders pipeline fails about twice a week and someone spends half a day fixing it each time. The team wants to start a new ML project instead.",
      options: [
        { t: "Start the ML project; keep patching" },
        { t: "Fix the pipeline properly first: it costs about a day a week and every report depends on it", right: true },
        { t: "Hire someone to do the patching" },
      ],
      why: "2 failures × half a day = a day a week, about 50 days a year, and the ML project would be built on the same flaky data. Fix the foundation first.",
      lesson: "prio-foundations",
    },
    {
      id: "exposed-data",
      source: "Monday",
      situation: "You discover a dashboard with customers' IC numbers is visible to the whole company. The team is mid-sprint on a sales dashboard due Friday.",
      options: [
        { t: "Finish the sprint, then look at it" },
        { t: "Add it to the backlog" },
        { t: "Restrict the dashboard and remove the IC numbers today; tell the sales team Friday may slip", right: true },
      ],
      why: "Exposed personal data is a live risk; the sales dashboard is a deadline. Risk jumps the queue, and telling sales early is better than a surprise.",
      lesson: "prio-risk",
    },
    {
      id: "regulator",
      source: "Compliance",
      situation: "A regulator report is due in three weeks and the data for one section doesn't exist yet. The team planned to spend those weeks on a recommendation engine.",
      options: [
        { t: "Build the regulator section first", right: true },
        { t: "Keep to the plan and ask for an extension" },
        { t: "Split the team evenly" },
      ],
      why: "A missed regulatory deadline has a fixed, serious cost and no upside; the recommendation engine can start three weeks later.",
      lesson: "prio-risk",
    },
    {
      id: "ceo-adhoc",
      source: "CEO's office",
      situation: "The CEO's office asks for a new dashboard this quarter. The ranked list is full, and the request would push out the finance reconciliation that saves 24 days a year.",
      options: [
        { t: "Just say yes and work weekends" },
        { t: "Say no without explanation" },
        { t: "Show the ranked list and ask the CEO's office which item theirs should replace", right: true },
      ],
      why: "A silent yes means something else quietly slips. Showing the trade-off lets the person with the authority choose it knowingly.",
      lesson: "prio-say-no",
    },
    {
      id: "everything-p1",
      source: "Team lead",
      situation: "Every one of the 18 open requests is labelled 'Priority 1' by the people who asked.",
      options: [
        { t: "Work on them in the order they arrived" },
        { t: "Rank them on one list by value, effort and risk, and share it", right: true },
        { t: "Ask for more headcount before doing any" },
      ],
      why: "When everything is P1, nothing is. One shared ranked list with the reasons is what makes 'not this quarter' explainable.",
      lesson: "prio-say-no",
    },
  ],
};

export default GAME;
