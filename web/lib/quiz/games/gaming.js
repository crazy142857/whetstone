// Business analytics: when a measure becomes a target, people find the
// cheapest way to hit it. Predict how each target gets gamed, and pick
// the companion measure that keeps it honest.

const GAME = {
  slug: "target-gaming",
  name: "Target Gaming",
  pillar: "business",
  blurb:
    "Management sets a target and ties a bonus to it. Predict the shortcut people will take, and pick the second measure that keeps the target honest.",
  intro:
    "Goodhart's law: when a measure becomes a target, it stops being a good measure. People are clever, and a bonus on one number invites the cheapest way to move it, which is rarely the way management hoped. Each round is a new target. Spot the shortcut, or the measure that would catch it.",
  how: [
    "Each round: a target, who it applies to, and what's being rewarded.",
    "Pick the most likely shortcut, or the companion measure that would catch it.",
    "100 points for the right call. The reveal explains the behaviour.",
  ],
  question: "What happens next?",
  lessons: {
    "gaming-shortcut": {
      title: "People hit the number the cheapest way",
      summary:
        "A target on calls closed per hour gets calls closed, not problems solved. Ask what the easiest way to move the number is: that's what will happen.",
      defend: "Before setting a target, list three cheap ways to hit it without doing the real job, and design against them.",
    },
    "gaming-pair": {
      title: "Pair every target with its counterweight",
      summary:
        "Speed with quality, volume with returns, sales with margin. A second measure that gets worse when the first is gamed makes the shortcut visible.",
      defend: "For each target, add a paired measure that moves the wrong way if the target is gamed, and review them together.",
    },
    "gaming-timing": {
      title: "Targets move work in time",
      summary:
        "Monthly and quarterly targets invite pulling sales forward, delaying costs, or holding cases until the new period. The total doesn't change; only when it's counted does.",
      defend: "Watch the days either side of a deadline, and compare rolling periods, not just calendar ones.",
    },
    "gaming-selection": {
      title: "Picking easy cases",
      summary:
        "A success-rate target makes people avoid hard cases: surgeons decline risky patients, collectors chase small debts, schools discourage weak students from sitting exams.",
      defend: "Track who is turned away or not counted, and adjust rates for how hard the cases were.",
    },
    "gaming-redefine": {
      title: "Changing what counts",
      summary:
        "The quickest way to cut 'open complaints' is to reclassify complaints as enquiries. When a definition sits with the person measured, it drifts.",
      defend: "Keep definitions and classification with someone who isn't rewarded on the number, and audit a sample.",
    },
  },
  scenarios: [
    {
      id: "call-time",
      source: "Call centre bonus",
      situation: "Agents now get a bonus for keeping average call time under 4 minutes.",
      options: [
        { t: "Agents become more efficient at solving problems" },
        { t: "Agents end calls early or transfer them, and customers call back", right: true },
        { t: "Customers will be happier with shorter calls" },
      ],
      why: "The cheapest way to shorten a call is to end it, not to solve the problem faster. Expect more repeat calls and transfers. Pair call time with 'resolved on first contact'.",
      lesson: "gaming-shortcut",
    },
    {
      id: "call-pair",
      source: "Fixing the call-centre target",
      situation: "Which second measure would best catch agents cutting calls short?",
      options: [
        { t: "Calls answered per hour" },
        { t: "Average hold time" },
        { t: "Share of customers who call again about the same issue within 7 days", right: true },
      ],
      why: "A cut-short call produces a repeat call. Repeat contacts rise exactly when call time is gamed; calls per hour would reward the same shortcut.",
      lesson: "gaming-pair",
    },
    {
      id: "quarter-end",
      source: "Sales team quarterly target",
      situation: "Sales reps get a bonus for hitting their quarterly target. Orders spike in the last week of each quarter and slump in the first two weeks of the next.",
      options: [
        { t: "Customers prefer to buy at quarter-end" },
        { t: "Reps pull orders forward with discounts and hold others back if the target's already hit", right: true },
        { t: "A seasonal pattern unrelated to the target" },
      ],
      why: "The spike-then-slump around every quarter-end is the signature of timing games: discounts to close early, and deals parked once the bonus is safe. Look at discount levels in the last week.",
      lesson: "gaming-timing",
    },
    {
      id: "debt-recovery",
      source: "Collections team",
      situation: "Collectors are rewarded on the share of overdue accounts they recover.",
      options: [
        { t: "Collectors chase small, easy debts and leave large, difficult ones", right: true },
        { t: "Collectors work all accounts equally hard" },
        { t: "Recovery rates fall" },
      ],
      why: "A rate rewards easy wins: ten RM50 debts recovered look better than one RM50,000 debt. Measure ringgit recovered as well as the rate, or weight by size.",
      lesson: "gaming-selection",
    },
    {
      id: "complaints",
      source: "Branch scorecard",
      situation: "Branch managers are now ranked on the number of complaints logged each month. Each branch logs its own.",
      options: [
        { t: "Branches improve service and complaints fall" },
        { t: "Complaints get logged as 'feedback' or 'enquiries' instead", right: true },
        { t: "Customers complain more" },
      ],
      why: "When the person measured decides what counts as a complaint, the category shifts. Have a central team classify, or audit a sample of 'enquiries'.",
      lesson: "gaming-redefine",
    },
    {
      id: "delivery-on-time",
      source: "Logistics target",
      situation: "Drivers get a bonus for 98% on-time delivery. Which pair of measures best keeps this honest?",
      options: [
        { t: "On-time rate and fuel used" },
        { t: "On-time rate and deliveries per driver" },
        { t: "On-time rate and 'customer not home' failed deliveries", right: true },
      ],
      why: "A late driver can mark a parcel 'customer not home' and avoid a late delivery. If on-time rises while 'not home' rises too, the target is being gamed.",
      lesson: "gaming-pair",
    },
    {
      id: "tickets-closed",
      source: "IT helpdesk",
      situation: "The IT team's target is tickets closed per week.",
      options: [
        { t: "Big problems get split into several small tickets, and tickets are closed before the user confirms", right: true },
        { t: "The team fixes the root causes so fewer tickets arrive" },
        { t: "Users log fewer tickets" },
      ],
      why: "More closed tickets is easiest by making more tickets and closing them quickly. Fixing root causes reduces tickets, which this target punishes. Pair it with reopened tickets and user satisfaction.",
      lesson: "gaming-shortcut",
    },
    {
      id: "budget-spend",
      source: "Department budgets",
      situation: "Departments that underspend have their budget cut next year. Spending rises sharply every December.",
      options: [
        { t: "December is genuinely busy" },
        { t: "Departments spend what's left before year-end to protect next year's budget", right: true },
        { t: "Prices rise in December" },
      ],
      why: "'Use it or lose it' rewards spending, not value. The December spike is departments protecting their budgets. Let a share of savings roll over, or plan budgets from need.",
      lesson: "gaming-timing",
    },
    {
      id: "hospital-wait",
      source: "Clinic waiting-time target",
      situation: "Clinics must see 95% of patients within 30 minutes of arrival. One clinic hits 99% but complaints about waiting have doubled.",
      options: [
        { t: "Patients are being greeted within 30 minutes, then wait in a second queue", right: true },
        { t: "Complaints are unrelated to waiting" },
        { t: "The clinic is genuinely faster" },
      ],
      why: "If 'seen' can mean a quick triage greeting, the clock stops and the real wait moves to the next queue. Measure arrival to treatment, not arrival to first contact.",
      lesson: "gaming-redefine",
    },
    {
      id: "exam-pass",
      source: "Training provider",
      situation: "A training company is paid by its pass rate on a certification exam. Which change would game it?",
      options: [
        { t: "Better teaching" },
        { t: "Telling weaker students to postpone the exam until 'they're ready'", right: true },
        { t: "Longer courses" },
      ],
      why: "Pass rate improves if only the strongest sit the exam. Track how many enrolled students sit it at all, as well as how many pass.",
      lesson: "gaming-selection",
    },
    {
      id: "returns",
      source: "Online sales target",
      situation: "The e-commerce team's bonus is on gross sales. Which measure should sit next to it?",
      options: [
        { t: "Website visits" },
        { t: "Average order value" },
        { t: "Returns and refunds, so the target is effectively net sales", right: true },
      ],
      why: "Gross sales can be pushed with free returns and 'buy three sizes' offers that come back next week. Net of returns, that shortcut stops paying.",
      lesson: "gaming-pair",
    },
  ],
};

export default GAME;
