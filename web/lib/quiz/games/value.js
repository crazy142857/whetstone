// Data strategy: showing (and judging) the value of data work honestly.
// Made-up company, projects and numbers; arithmetic is in each reveal.

const GAME = {
  slug: "show-the-value",
  name: "Show the Value",
  pillar: "strategy",
  blurb:
    "The forecast model \"saved RM 2 million\". The dashboard has 400 views. The team \"freed up 1,000 hours\". Judge each claim of data value the way a sceptical CFO would, and find the honest measure.",
  intro:
    "Data teams are asked to prove their worth, and the easy numbers (dashboards built, views, models deployed) prove little. Value is a better decision, measured against what would have happened anyway. Each round is a value claim. Pick the honest reading or the better measure.",
  how: [
    "Each round: a data project and a claim about its value.",
    "Pick the reading a sceptical finance director would accept.",
    "100 points for the best call. The reveal shows the arithmetic.",
  ],
  question: "What's the honest reading?",
  lessons: {
    "versus-baseline": {
      title: "Value is the difference from what would have happened",
      summary:
        "A result that would have happened anyway isn't the project's value. Sales rose after the dashboard launched, but they rose everywhere, including teams that never opened it.",
      defend: "Compare with a baseline: a control group, the previous method, or teams without the change.",
    },
    "use-not-output": {
      title: "Count decisions, not deliverables",
      summary:
        "Dashboards built, models deployed and reports sent are outputs. Value comes only when someone decides differently because of them.",
      defend: "Measure what changed: decisions taken, actions triggered, money or time actually saved.",
    },
    "real-savings": {
      title: "Hours saved aren't money saved",
      summary:
        "Automating a report frees time, but the cost only falls if people do something more valuable with it or the work isn't refilled. Multiplying hours by a salary rate overstates the saving.",
      defend: "Say what the freed time went to, and count cash savings only where costs actually fell.",
    },
    "full-cost": {
      title: "Count the full cost",
      summary:
        "Projects quote build cost and forget the rest: licences, cloud, support, maintenance and the people who keep it running. Over a few years, running costs often exceed the build.",
      defend: "Compare value against total cost of ownership over a realistic life, not just the build.",
    },
    "leading-signals": {
      title: "Use early signals while you wait",
      summary:
        "Some value takes a year to show in profit. Adoption and early behaviour changes tell you sooner whether it's on track, and when to stop.",
      defend: "Agree leading measures up front (usage by the right people, decisions changed) and review them monthly.",
    },
  },
  scenarios: [
    {
      id: "dashboard-sales",
      source: "Year-end review",
      situation: "Sales rose 12% in the year after the new sales dashboard launched. The data team claims the dashboard drove the growth.",
      facts: ["The market grew about 11% that year.", "Branches that rarely opened the dashboard grew 11%; heavy users grew 13%."],
      options: [
        { t: "The dashboard drove 12% growth" },
        { t: "At most about 2 points of the growth might relate to the dashboard, and heavy users may simply be the stronger branches", right: true },
        { t: "The dashboard had no value at all" },
      ],
      why: "Most of the 12% matches the market's 11%. Heavy users grew 2 points more than light users, but busy, well-run branches may use dashboards more anyway. A fair claim is \"maybe a little\", and a pilot with a comparison group would settle it.",
      lesson: "versus-baseline",
    },
    {
      id: "views-count",
      source: "Team update",
      situation: "The data team reports 400 dashboard views last month as evidence of impact.",
      options: [
        { t: "400 views proves the dashboards are valuable" },
        { t: "Views should be counted per dashboard" },
        { t: "Ask which decisions changed because of them; views show attention, not value", right: true },
      ],
      why: "Views can be one curious person refreshing a page. The question is whether anyone decided differently: reordered stock, moved budget, called a customer. A few documented decisions are stronger evidence than thousands of views.",
      lesson: "use-not-output",
    },
    {
      id: "hours-saved",
      source: "Automation project",
      situation: "Automating the weekly sales pack saves analysts 20 hours a month. The project claims RM 48,000 a year saved (240 hours × RM 200 an hour).",
      options: [
        { t: "RM 48,000 is the saving" },
        { t: "The saving is time; it's worth money only if it's used for something valuable or costs actually fall", right: true },
        { t: "There's no saving: the analysts are still paid" },
      ],
      why: "240 hours a year is real capacity, but nobody's salary fell. It's worth what the analysts now do instead (say, the churn analysis that kept two customers). State it as freed time and what it went to.",
      lesson: "real-savings",
    },
    {
      id: "forecast-saving",
      source: "Model results",
      situation: "A demand forecast model cut stock write-offs from RM 900,000 to RM 600,000 a year. The previous year, before the model, write-offs were RM 650,000.",
      options: [
        { t: "It saved RM 300,000 a year" },
        { t: "It saved RM 600,000 a year" },
        { t: "Compare with a normal year: write-offs swing a lot, so the saving may be nearer RM 50,000 to 300,000; check against stores without the model", right: true },
      ],
      why: "RM 900,000 may have been an unusually bad year. Against the year before (650,000), the drop is 50,000; against the bad year, 300,000. A comparison with stores or products not using the model gives the honest figure.",
      lesson: "versus-baseline",
    },
    {
      id: "build-cost-only",
      source: "Business case",
      situation: "A business case says a customer data platform costs RM 150,000 to build and will save RM 100,000 a year, so it pays back in 18 months.",
      facts: ["Licences are RM 60,000 a year.", "It needs half an engineer to run: about RM 70,000 a year."],
      options: [
        { t: "Payback in 18 months: approve" },
        { t: "Running costs are RM 130,000 a year, more than the RM 100,000 saving, so it never pays back", right: true },
        { t: "Payback in 3 years" },
      ],
      why: "Yearly cost is 60,000 + 70,000 = 130,000 against 100,000 saved: a 30,000 loss every year, before the 150,000 build. The case only works if the savings are much larger or the running costs smaller.",
      lesson: "full-cost",
    },
    {
      id: "models-deployed",
      source: "Annual objectives",
      situation: "The data science team's objective for the year is \"deploy 10 machine-learning models\".",
      options: [
        { t: "A good objective: clear and countable" },
        { t: "Raise it to 15 models" },
        { t: "Replace it with business outcomes the models should move, like fewer stock-outs or higher retention", right: true },
      ],
      why: "A count of models rewards shipping many small ones whether or not they're used. Tying the goal to outcomes rewards the one model that matters over nine that don't.",
      lesson: "use-not-output",
    },
    {
      id: "early-adoption",
      source: "Three months in",
      situation: "A pricing tool should raise margin, but margin is reported quarterly and is affected by many things. Three months in, the CFO asks whether it's working.",
      options: [
        { t: "Wait two years for margin data" },
        { t: "Look at how many quotes use the tool's suggested price, and the margin on those quotes against others", right: true },
        { t: "Count logins to the tool" },
      ],
      why: "Use of the suggested price on real quotes is an early sign of behaviour change, and comparing margin on those quotes against others gives an early read on value. Logins don't show whether prices changed.",
      lesson: "leading-signals",
    },
    {
      id: "stop-or-continue",
      source: "Six-month review",
      situation: "A churn model went live six months ago. Account managers were meant to call flagged customers. Logs show 4% of flagged customers were called.",
      options: [
        { t: "Retrain the model to be more accurate" },
        { t: "The model can't add value until flags lead to calls; fix the process (or stop) before improving the model", right: true },
        { t: "Declare success: the model is live" },
      ],
      why: "With 96% of flags ignored, model accuracy hardly matters. The early signal says the bottleneck is the follow-up process. Fix that, or stop paying to run the model.",
      lesson: "leading-signals",
    },
    {
      id: "reconciliation",
      source: "Finance automation",
      situation: "Automated bank reconciliation replaced a temporary contract worker (RM 4,500 a month) whose contract was not renewed.",
      options: [
        { t: "A cash saving of about RM 54,000 a year, less the automation's running cost", right: true },
        { t: "No real saving: it's just hours" },
        { t: "RM 54,000 a year, ignoring running costs" },
      ],
      why: "Here a cost really fell: 4,500 × 12 = 54,000 a year. Subtract what the automation costs to run each year, and that's an honest cash saving.",
      lesson: "real-savings",
    },
    {
      id: "pilot-control",
      source: "Planning",
      situation: "Before rolling a stock-alert tool to all 40 stores, the data team wants to prove its value.",
      options: [
        { t: "Roll it out everywhere and compare this year with last year" },
        { t: "Give it to 20 stores chosen at random, compare stock-outs with the other 20 over two months", right: true },
        { t: "Survey store managers on whether they like it" },
      ],
      why: "A random half gives a fair comparison over the same period, season and promotions. Year-on-year mixes the tool with everything else that changed; liking a tool isn't the same as fewer stock-outs.",
      lesson: "versus-baseline",
    },
    {
      id: "cloud-bill",
      source: "Year two",
      situation: "A real-time analytics platform built last year has a cloud bill that grew from RM 3,000 to RM 19,000 a month. Its dashboards are used weekly.",
      options: [
        { t: "Fine: data platforms are expensive" },
        { t: "Ask for more budget" },
        { t: "Count the RM 228,000 yearly running cost against the value, and consider a cheaper daily design that weekly use allows", right: true },
      ],
      why: "19,000 × 12 = 228,000 a year for dashboards used weekly. Total cost has to be weighed against value; a daily batch would likely serve weekly decisions at a fraction of the cost.",
      lesson: "full-cost",
    },
  ],
};

export default GAME;
