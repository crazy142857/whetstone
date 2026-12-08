// Data governance: everyday calls about who owns data, what a number means,
// how long to keep things, and who may use data for what. Made-up company
// and people throughout. Plain language, no framework jargon needed.

const GAME = {
  slug: "governance",
  name: "Who Decides?",
  pillar: "governance",
  blurb:
    "Two teams report different customer counts. Marketing wants to reuse support chats. A spreadsheet has no owner. Make the governance call that keeps data trusted, without a 40-page policy.",
  intro:
    "Data governance sounds like committees. In practice it's a handful of everyday calls: who owns this data, what does this number mean, how long do we keep it, and may we use it for that? Get them right and people trust the dashboards.",
  how: [
    "Each round: a situation from work and the options people suggest.",
    "Pick the call that fixes the cause, not just today's symptom.",
    "100 points for the best call. The reveal says why the others fall short.",
  ],
  question: "What's the best call?",
  lessons: {
    "one-definition": {
      title: "One definition per number",
      summary:
        "When two teams report \"active customers\" and get different answers, both are usually right by their own definition. The problem is having two definitions under one name.",
      defend: "Agree one written definition per key number, give it an owner, and name variants differently (\"active in 30 days\", \"paying\").",
    },
    "data-owner": {
      title: "Every dataset has an owner",
      summary:
        "Data with no named owner decays: nobody fixes errors, approves access or decides when it's out of date. \"IT owns it\" usually means nobody does.",
      defend: "Name a business owner for each important dataset: the person who decides what's correct and who may use it.",
    },
    "purpose-limit": {
      title: "Use data for what it was collected for",
      summary:
        "Data collected for one purpose (support, delivery, payroll) can't just be reused for another (marketing, profiling). Privacy laws, including Malaysia's PDPA, are built on this.",
      defend: "Before reusing personal data, check what people were told and agreed to. If the new use is different, ask, anonymise, or don't.",
    },
    retention: {
      title: "Keep it as long as needed, then delete",
      summary:
        "Keeping everything forever feels safe and isn't: old personal data is risk with no benefit, and every leak is bigger for it. Deleting too early breaks legal and tax duties.",
      defend: "Set a retention period per kind of data (with the legal minimums), and delete or anonymise on schedule.",
    },
    lineage: {
      title: "Know where a number comes from",
      summary:
        "When a figure is questioned, the first job is tracing it: which source, which filters, which transformations. Without lineage, every disagreement becomes an argument.",
      defend: "Document the source and logic behind key reports, close to the report itself, and keep it updated when the logic changes.",
    },
    "fix-at-source": {
      title: "Fix it at the source",
      summary:
        "Correcting a bad value in a report or a spreadsheet copy fixes one view; the next report still shows the error. Each local fix also creates a new version of the truth.",
      defend: "Correct data where it's created or mastered, and let reports pick up the fix.",
    },
    "governance-fit": {
      title: "Just enough governance",
      summary:
        "Not every request needs a committee. Low-risk data, used for its original purpose, by the people it's meant for, should be easy to get. Heavy process everywhere pushes people to work around it.",
      defend: "Match the process to the risk: light for low-risk, careful for personal or sensitive data.",
    },
  },
  scenarios: [
    {
      id: "two-customer-counts",
      source: "Monthly business review",
      situation:
        "Sales reports 48,200 active customers. Finance reports 39,500. The CEO asks which one is right, and the two teams spend the meeting arguing.",
      facts: ["Sales counts anyone who logged in during the last 90 days.", "Finance counts anyone who paid in the last 30 days."],
      options: [
        { t: "Use Finance's number: money is the most reliable source" },
        { t: "Agree one definition of \"active customer\" with an owner, and rename the other measure", right: true },
        { t: "Average the two numbers for the board pack" },
      ],
      why: "Both numbers are correct for what they measure. The trouble is two meanings under one name. Pick the definition the business means by \"active\", write it down with an owner, and give the other measure its own name (\"logged in, 90 days\").",
      lesson: "one-definition",
    },
    {
      id: "orphan-spreadsheet",
      source: "Shared drive",
      situation:
        "A spreadsheet of supplier bank details is used by three teams for payments. Someone notices two suppliers' account numbers are out of date. Nobody knows who maintains the file.",
      options: [
        { t: "Fix the two rows yourself and carry on" },
        { t: "Ask IT to lock the file" },
        { t: "Get a named owner for supplier data (usually procurement or finance) who approves changes", right: true },
        { t: "Make a fresh copy with the corrections for your team" },
      ],
      why: "Payment details with no owner are how money goes to the wrong account, by mistake or by fraud. Fixing rows yourself or making a copy leaves the same gap. Someone in the business must own supplier data and approve changes to it.",
      lesson: "data-owner",
    },
    {
      id: "support-chats-marketing",
      source: "Marketing request",
      situation:
        "Marketing wants to use 18 months of customer support chats to find people to target with an upgrade offer.",
      facts: ["Customers were told chats are used to resolve their issue and improve service.", "Nothing was said about marketing."],
      options: [
        { t: "Fine: it's our data and it would help sales" },
        { t: "Fine, as long as only marketing sees it" },
        { t: "Not for targeting individuals; aggregated themes to improve the product are okay", right: true },
      ],
      why: "People shared those chats to get help, not to be marketed to. Using them to pick targets is a new purpose they never agreed to. Learning from them in aggregate (common complaints, missing features) stays close to the original purpose.",
      lesson: "purpose-limit",
    },
    {
      id: "keep-cvs-forever",
      source: "HR shared folder",
      situation:
        "HR keeps every CV ever received, back to 2014, \"in case we want to contact someone again\". Unsuccessful candidates were never told.",
      options: [
        { t: "Keep them all: they might be useful one day" },
        { t: "Set a retention period for unsuccessful candidates, tell candidates, and delete older CVs", right: true },
        { t: "Move them to a locked archive and keep them" },
      ],
      why: "Years of CVs nobody agreed to have kept is personal data with risk and no plan. Locking it doesn't change that. Pick a sensible period (say a year, with consent to keep longer), tell candidates, and delete the rest.",
      lesson: "retention",
    },
    {
      id: "delete-invoices",
      source: "Storage clean-up",
      situation:
        "To save space, IT proposes deleting all invoices older than two years from the finance system.",
      facts: ["Tax and company law require business records to be kept for several years (seven in Malaysia for most records)."],
      options: [
        { t: "Go ahead: two years is plenty" },
        { t: "Check the legal retention period for each record type before deleting anything", right: true },
        { t: "Keep everything forever, storage is cheap" },
      ],
      why: "Retention cuts both ways. Invoices have legal minimums, so deleting at two years would break the law. Keeping everything forever isn't the answer either. Set periods by record type, starting from what the law requires.",
      lesson: "retention",
    },
    {
      id: "revenue-question",
      source: "Email from the CFO",
      situation:
        "The CFO asks why the revenue on the sales dashboard is RM 2.1 million higher than in the finance system for the same quarter. Nobody can say how the dashboard calculates it.",
      options: [
        { t: "Change the dashboard to match finance's number" },
        { t: "Trace and document the dashboard's source, filters and logic, then reconcile", right: true },
        { t: "Add a note that the dashboard is unofficial" },
      ],
      why: "Overwriting the number hides the cause, and a disclaimer just stops people trusting it. Trace where the figure comes from (often orders vs invoices, or tax included) and write it down, so the next question takes minutes, not days.",
      lesson: "lineage",
    },
    {
      id: "fix-in-report",
      source: "Analyst's workaround",
      situation:
        "The CRM has 300 customers in the wrong region. An analyst fixes them in a lookup table in her Power BI report, so her dashboard is right.",
      options: [
        { t: "Great: the dashboard is correct now" },
        { t: "Share her lookup table with other analysts" },
        { t: "Get the regions corrected in the CRM, and fix the process that put them wrong", right: true },
      ],
      why: "Her report is right; every other report, export and email campaign is still wrong, and now two versions disagree. Fix the CRM, and find out why regions go wrong at entry, so it stays fixed.",
      lesson: "fix-at-source",
    },
    {
      id: "menu-data-request",
      source: "Access request",
      situation:
        "The canteen team asks for last month's sales of each menu item, to plan orders. There's no personal data in it.",
      options: [
        { t: "Send it to the data governance council for review" },
        { t: "Ask them to fill in a data protection impact assessment first" },
        { t: "Give it to them: low-risk data, used for its obvious purpose", right: true },
      ],
      why: "Menu sales with no personal data, for ordering food: there's nothing to protect here. Putting it through a council teaches people that governance means delay, and they'll stop asking next time, even when it matters.",
      lesson: "governance-fit",
    },
    {
      id: "new-kpi-owner",
      source: "Leadership team",
      situation:
        "Leadership introduces a new KPI, \"customer health score\", for every account manager's bonus. Three analysts are each asked to build it.",
      options: [
        { t: "Let each analyst build their own version and compare" },
        { t: "Have one owner define the score's formula in writing before anyone builds it", right: true },
        { t: "Use whichever version gives the highest scores" },
      ],
      why: "A number that decides bonuses needs one agreed formula before it's built, or three versions will appear and people will pick the friendliest. Name an owner, write the definition, then build it once.",
      lesson: "one-definition",
    },
    {
      id: "location-data",
      source: "Product idea",
      situation:
        "The delivery app collects drivers' GPS locations to route orders. A manager wants to use the same data to check whether drivers take long lunch breaks.",
      options: [
        { t: "Fine: it's the company's app" },
        { t: "Only after checking it's lawful, telling drivers, and getting HR and legal to agree", right: true },
        { t: "Fine if it's only done for a month" },
      ],
      why: "The location data was collected to route deliveries. Monitoring staff is a different, more intrusive purpose. It might be possible, but only openly: legal basis, a clear policy, and drivers told first.",
      lesson: "purpose-limit",
    },
    {
      id: "duplicate-glossary",
      source: "Data team retro",
      situation:
        "The data team keeps answering the same question: \"what does churn mean on this dashboard?\" The definition is in a slide deck from two years ago.",
      options: [
        { t: "Write the definition on the dashboard itself and in one shared glossary, with an owner", right: true },
        { t: "Email the slide deck to everyone again" },
        { t: "Run a training session on churn" },
      ],
      why: "Definitions belong where people read the numbers, and in one place that's kept current. A two-year-old deck and a training session both fade. A glossary entry with an owner and a line on the dashboard don't.",
      lesson: "lineage",
    },
  ],
};

export default GAME;
