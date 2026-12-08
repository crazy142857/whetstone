// Data governance: write the definition. Two teams count the same word
// differently; pick the definition (or the fix) that ends the argument.

const GAME = {
  slug: "definitions",
  name: "Definition Duel",
  pillar: "governance",
  blurb:
    "What's a \"new customer\"? Is revenue before or after returns? When is an order \"on time\"? Settle the arguments by writing definitions that hold up to edge cases.",
  intro:
    "Half of all \"the numbers don't match\" meetings are about definitions, not data. A good definition fits the decision it serves, says what happens in the awkward cases, names its variants differently and records when it changed. Each round is a definition fight. Settle it.",
  how: [
    "Each round: a metric two teams count differently, or a definition with a gap.",
    "Pick the definition or fix that holds up.",
    "100 points for the best call. The reveal explains what makes it hold.",
  ],
  question: "What's the best call?",
  lessons: {
    "fit-the-decision": {
      title: "Define it for the decision",
      summary:
        "There's rarely one true definition. \"Revenue\" for a sales bonus, a tax return and a board pack may reasonably differ. The definition should fit what the number is used to decide.",
      defend: "Start from the decision the number drives, and pick the definition that serves it.",
    },
    "edge-cases": {
      title: "Spell out the awkward cases",
      summary:
        "Definitions break at the edges: an order split across two deliveries, a customer who returns after two years, a refund in the next month. If the definition doesn't say, each analyst decides differently.",
      defend: "List the edge cases with each definition and say how each is counted.",
    },
    "name-the-variants": {
      title: "Different meanings, different names",
      summary:
        "When two teams legitimately need different versions, sharing one name guarantees confusion. Distinct names (\"gross sales\", \"net sales\") let both exist without arguments.",
      defend: "Give each variant its own clear name, and keep the plain name for the one the company agrees on.",
    },
    "explicit-window": {
      title: "State the time window",
      summary:
        "\"Active\", \"new\" and \"churned\" all depend on a time window: active in the last 30 days or 90? Without one written into the definition, every report picks its own.",
      defend: "Put the window (and whether it's calendar or rolling) into the definition itself.",
    },
    "version-changes": {
      title: "Record when a definition changes",
      summary:
        "When a definition changes, last year's numbers were counted the old way. Without a note, the change looks like a business shift on every trend chart.",
      defend: "Version definitions with a change date, restate history where possible, and mark the break on reports where not.",
    },
  },
  scenarios: [
    {
      id: "new-customer",
      source: "Marketing vs Finance",
      situation: "Marketing counts a \"new customer\" as anyone whose first order is this month. Finance also counts customers who come back after more than two years away.",
      options: [
        { t: "Use Marketing's: first order ever" },
        { t: "Keep both under one name and footnote it" },
        { t: "Define \"new customer\" as first order ever, and count returners as \"reactivated\"", right: true },
      ],
      why: "Both counts are useful, so give them names: new (never bought before) and reactivated (back after a long gap). The plain name gets one agreed meaning, and nobody's number disappears.",
      lesson: "name-the-variants",
    },
    {
      id: "revenue-returns",
      source: "Sales bonus scheme",
      situation: "The sales bonus is paid on \"revenue\". Some reps close deals they know will be partly returned in the following month.",
      options: [
        { t: "Pay on revenue net of returns within 60 days", right: true },
        { t: "Pay on gross revenue: it's simpler" },
        { t: "Pay on revenue including tax" },
      ],
      why: "For a bonus, the definition shapes behaviour. Netting returns within a set window rewards sales that stick. The board might still look at gross; the bonus needs the definition that fits its decision.",
      lesson: "fit-the-decision",
    },
    {
      id: "on-time-split",
      source: "Operations",
      situation: "\"On-time delivery\" is the share of orders delivered by the promised date. Some orders arrive in two shipments, one on time and one late. Two analysts report 91% and 86%.",
      options: [
        { t: "Average the two analysts' figures" },
        { t: "Write it down: an order is on time only if every part arrives by the promised date", right: true },
        { t: "Leave split orders out" },
      ],
      why: "The analysts handled split orders differently. The definition must say how. \"Every part by the promised date\" matches what the customer experiences; leaving them out hides the problem.",
      lesson: "edge-cases",
    },
    {
      id: "active-window",
      source: "Product dashboard",
      situation: "Three dashboards show \"active users\" of 4,100, 6,800 and 9,300. One counts the last 7 days, one the calendar month, one the last 90 days.",
      options: [
        { t: "Use the largest number" },
        { t: "Remove \"active users\" from all dashboards" },
        { t: "Define \"active\" with its window (e.g. any login in the last 30 days, rolling) and label every chart with it", right: true },
      ],
      why: "All three are \"right\" for their window. Agreeing one window, written into the definition and shown on every chart, makes the dashboards match.",
      lesson: "explicit-window",
    },
    {
      id: "headcount-contractors",
      source: "HR vs Finance",
      situation: "HR reports headcount of 412; Finance reports 455. Finance includes contractors and interns; HR counts permanent staff only.",
      options: [
        { t: "Agree \"headcount\" means permanent staff, and report \"total workforce\" separately", right: true },
        { t: "Use the bigger number: it's more complete" },
        { t: "Ask HR to include contractors" },
      ],
      why: "Both figures answer different questions. Name them differently (headcount vs total workforce) and each team keeps the number it needs.",
      lesson: "name-the-variants",
    },
    {
      id: "churn-date",
      source: "Subscription business",
      situation: "A customer gives notice in March, their contract ends in May, and they stop paying in June. Reports disagree on which month they churned.",
      options: [
        { t: "Let each report choose" },
        { t: "Count it in all three months" },
        { t: "Write down one churn date (e.g. the contract end date) and use it everywhere", right: true },
      ],
      why: "Any of the three dates is defensible; having three in use isn't. Pick one (contract end matches revenue), write it into the definition, and the monthly churn figures will match.",
      lesson: "edge-cases",
    },
    {
      id: "definition-changed",
      source: "Year-end review",
      situation: "In July, \"active customer\" changed from 90 days to 30 days. The year's chart shows active customers falling 35% in July.",
      options: [
        { t: "Report a 35% drop in customers" },
        { t: "Recalculate January to June with the new definition, or mark the change on the chart", right: true },
        { t: "Switch back to the old definition" },
      ],
      why: "The drop is the definition, not the customers. Restate history with the new rule if the data allows; otherwise mark the break clearly so nobody reads it as a collapse.",
      lesson: "version-changes",
    },
    {
      id: "board-vs-tax",
      source: "Finance",
      situation: "The tax team wants revenue recognised by invoice date; the board pack shows revenue when installation is complete. A director says one of them must be wrong.",
      options: [
        { t: "Neither: each fits its purpose; name them clearly and explain the difference once", right: true },
        { t: "The tax version: it's the legal one" },
        { t: "The board version: it's more recent" },
      ],
      why: "Tax rules and management reporting can legitimately count revenue at different points. Clear names and one explanation stop the argument; forcing one version would break the other's purpose.",
      lesson: "fit-the-decision",
    },
    {
      id: "lead-definition",
      source: "Sales and Marketing",
      situation: "Marketing reports 2,400 leads a month; Sales says they got 600. Marketing counts every brochure download; Sales counts enquiries that ask for a quote.",
      options: [
        { t: "Marketing's number, because it's the top of the funnel" },
        { t: "Sales' number, because only quotes matter" },
        { t: "Agree stages with names (contact, qualified lead) and report both", right: true },
      ],
      why: "Downloads and quote requests are different stages. Naming them makes both counts useful (and shows the conversion between them) instead of an argument about who's right.",
      lesson: "name-the-variants",
    },
    {
      id: "month-boundary",
      source: "Monthly sales",
      situation: "An order placed online at 11:50 pm on 31 March, paid at 12:05 am on 1 April. The web report puts it in March; the finance report in April.",
      options: [
        { t: "Count it in both months" },
        { t: "Write down which timestamp decides the month (order or payment), and in which time zone", right: true },
        { t: "Ignore orders near midnight" },
      ],
      why: "Two timestamps and possibly two time zones: the definition must name the one that decides the period. Once written, both reports agree.",
      lesson: "explicit-window",
    },
    {
      id: "silent-change",
      source: "Dashboard history",
      situation: "An analyst quietly changed \"on-time\" from \"by the promised date\" to \"within 2 days of it\". On-time delivery jumped from 84% to 95% overnight.",
      options: [
        { t: "Celebrate the improvement" },
        { t: "Log the definition change with its date and approver, and show both versions for a while", right: true },
        { t: "Let analysts change definitions when they see fit" },
      ],
      why: "A definition change disguised as performance misleads everyone. Changes need an owner's approval, a recorded date and a period where both versions are shown.",
      lesson: "version-changes",
    },
  ],
};

export default GAME;
