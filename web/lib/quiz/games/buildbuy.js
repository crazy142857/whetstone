// Data architecture: build it, buy it, or use what you already have. Each
// round is a team's request; pick the sensible choice. Made-up company,
// products and numbers.

const GAME = {
  slug: "build-or-buy",
  name: "Build or Buy?",
  pillar: "architecture",
  blurb:
    "A home-made scheduler, a RM 400,000 platform for six users, a new database for one report. Each request is a choice between building, buying and using what you already run. Pick the one you'll still be happy with in two years.",
  intro:
    "Architecture decisions are mostly about what you'll be maintaining in two years. Building gives control and costs people forever; buying saves time but adds licences and lock-in; and often the best answer is a feature of something you already run. Each round is a request landing on the data team. Make the call.",
  how: [
    "Each round: a need, the team's size and what's already in place.",
    "Pick build, buy, or use what you have, with the right reasoning.",
    "100 points for the right call. The reveal shows the trade-off.",
  ],
  question: "What should the team do?",
  lessons: {
    "bb-commodity": {
      title: "Don't build commodity plumbing",
      summary:
        "Schedulers, connectors to common SaaS tools and login systems are solved problems. Building them means maintaining them forever, for no advantage.",
      defend: "Buy or adopt a well-supported tool for commodity needs, and spend engineering time where it's unique to you.",
    },
    "bb-differentiate": {
      title: "Build what makes you different",
      summary:
        "Logic that is your competitive edge, like your own pricing rules or a model on data only you have, is worth owning. A vendor's generic version makes you like everyone else.",
      defend: "Build the parts that are core to your business and that you'll keep improving.",
    },
    "bb-use-existing": {
      title: "Check what you already run",
      summary:
        "Many requests are a feature of a tool you already pay for: a warehouse's scheduled queries, the BI tool's alerts, the database's full-text search.",
      defend: "Before buying or building, check whether the current stack already does it well enough.",
    },
    "bb-total-cost": {
      title: "Count the whole cost",
      summary:
        "A licence price or a build estimate is only the start. Running, upgrading, security reviews, training and the people who understand it all cost money every year.",
      defend: "Compare the total cost over three years, including people and upkeep, not just the price tag.",
    },
    "bb-exit": {
      title: "Know how you'd leave",
      summary:
        "A tool that holds your data in a format only it can read, or your logic in its own language, is expensive to leave. That's fine if you've chosen it knowingly.",
      defend: "Prefer open formats and standard SQL, and check how you would get your data and logic out before signing.",
    },
  },
  scenarios: [
    {
      id: "scheduler",
      source: "Data engineering",
      situation: "An engineer proposes writing a home-made job scheduler with retries, dependencies and alerts for the team's 60 pipelines. Mature open-source and managed schedulers exist.",
      options: [
        { t: "Build it: it'll fit our needs exactly" },
        { t: "Adopt an established scheduler and put the time into the pipelines themselves", right: true },
        { t: "Keep using cron and email each other when jobs fail" },
      ],
      why: "Scheduling with retries and dependencies is a solved problem. A home-made one becomes a second product to maintain, usually by the one person who wrote it.",
      lesson: "bb-commodity",
    },
    {
      id: "connectors",
      source: "Analytics",
      situation: "The team needs data from the CRM, ad platforms and the payment provider: all popular SaaS tools whose APIs change a few times a year.",
      options: [
        { t: "Write and maintain a connector for each API" },
        { t: "Ask each vendor to email a CSV daily" },
        { t: "Use a managed connector service and check its price against the time saved", right: true },
      ],
      why: "Keeping up with every API change is ongoing work. Managed connectors spread that cost across their customers; the time saved goes into analysis.",
      lesson: "bb-commodity",
    },
    {
      id: "pricing-engine",
      source: "Commercial team",
      situation: "Pricing for installation jobs depends on your own rules about fabric, window size and fitting difficulty, which the business changes every quarter and considers its edge. A vendor offers a generic pricing module.",
      options: [
        { t: "Build and own the pricing rules, on your existing platform", right: true },
        { t: "Buy the generic module and adapt the business to it" },
        { t: "Keep pricing in each salesperson's spreadsheet" },
      ],
      why: "These rules are how the company competes, and they change often. Owning them means changing them in days, not waiting for a vendor's roadmap.",
      lesson: "bb-differentiate",
    },
    {
      id: "own-model",
      source: "Operations",
      situation: "You have ten years of your own installation-time records. A vendor sells a generic job-duration predictor trained on other industries.",
      options: [
        { t: "Buy the generic predictor: it's already built" },
        { t: "Build a simple model on your own records and compare it to the vendor's on recent jobs", right: true },
        { t: "Keep estimating by gut feel" },
      ],
      why: "Your own records are the asset no vendor has. A simple in-house model, checked side by side with the vendor's, shows whether owning it is worth it.",
      lesson: "bb-differentiate",
    },
    {
      id: "alerting",
      source: "Finance",
      situation: "Finance wants an email when daily sales drop more than 20%. Someone suggests buying a monitoring product. The BI tool you already use has data alerts.",
      options: [
        { t: "Buy the monitoring product" },
        { t: "Write a script on a server to check and email" },
        { t: "Set up an alert in the BI tool you already have", right: true },
      ],
      why: "It's a single threshold on a number already in the BI tool. Its built-in alerts do it in ten minutes with nothing new to run or pay for.",
      lesson: "bb-use-existing",
    },
    {
      id: "search",
      source: "Product team",
      situation: "Staff want to search product descriptions by keyword. A proposal adds a separate search engine cluster. The product data sits in Postgres, which has built-in full-text search, and there are 30,000 products.",
      options: [
        { t: "Use Postgres's full-text search first", right: true },
        { t: "Add the search cluster now for future growth" },
        { t: "Export to a spreadsheet and use Find" },
      ],
      why: "30,000 rows of text is easy for Postgres's own full-text search. A separate cluster adds syncing, servers and skills; add one only when the database genuinely can't keep up.",
      lesson: "bb-use-existing",
    },
    {
      id: "licence-only",
      source: "Procurement",
      situation: "Option A: a data platform licence at RM 120,000 a year. Option B: open source, \"free\". B would need two engineers' time to run (about RM 300,000 a year) and a security review.",
      options: [
        { t: "B: free beats RM 120,000" },
        { t: "Compare three-year totals: A about RM 360k plus admin; B about RM 900k plus reviews", right: true },
        { t: "A: paid tools are always better" },
      ],
      why: "Over three years, A is about 3 × 120k = RM 360k plus some admin time; B is about 3 × 300k = RM 900k in people. 'Free' software isn't free to run.",
      lesson: "bb-total-cost",
    },
    {
      id: "six-users",
      source: "Analytics",
      situation: "A vendor offers an enterprise analytics platform at RM 400,000 a year. Six analysts would use it, mainly for SQL and dashboards, which they already do in the current warehouse and BI tool.",
      options: [
        { t: "Buy it: it has more features" },
        { t: "Build your own platform instead" },
        { t: "Stay with the current tools; it's about RM 67,000 per user per year for things you already do", right: true },
      ],
      why: "RM 400,000 ÷ 6 ≈ RM 67,000 per analyst per year, for capabilities already covered. Buy when there's a need the current stack can't meet.",
      lesson: "bb-total-cost",
    },
    {
      id: "proprietary-format",
      source: "Architecture review",
      situation: "A new warehouse is cheaper but stores data in its own format, and its transformations are written in its own language. The other option stores open-format files and uses standard SQL.",
      options: [
        { t: "Cheaper wins: formats don't matter" },
        { t: "Price the cost of leaving each one in three years, and weigh that in", right: true },
        { t: "Build your own warehouse to avoid vendors" },
      ],
      why: "Leaving the cheaper one would mean converting all data and rewriting every transformation. That exit cost belongs in the comparison from day one.",
      lesson: "bb-exit",
    },
    {
      id: "export-check",
      source: "Before signing",
      situation: "A survey tool will hold five years of customer feedback. The contract says nothing about getting the data out if you leave.",
      options: [
        { t: "Sign: you can deal with it later" },
        { t: "Avoid any vendor that holds data" },
        { t: "Check you can export everything (answers, dates, ids) in a standard format, and get it in the contract", right: true },
      ],
      why: "Five years of feedback is valuable. Confirming a full, standard export before signing is cheap; discovering there isn't one later is not.",
      lesson: "bb-exit",
    },
  ],
};

export default GAME;
