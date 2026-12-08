// Data analytics: uncertainty. Each round is an estimate, forecast or
// probability someone gives; judge whether it's honest about how sure it
// is. Made-up company and numbers; the arithmetic is in each `why`.

const GAME = {
  slug: "calibration-check",
  name: "Calibration Check",
  pillar: "analytics",
  blurb:
    "\"Sales will be RM 4.2 million next quarter.\" \"90% sure.\" \"Between 3 and 5.\" Every forecast says how sure it is, or should. Spot the estimates that claim more certainty than they've earned.",
  intro:
    "A good estimate isn't just a number; it says how sure it is, and it's right about that. If you say 90% sure, you should be right about nine times in ten. Each round is a forecast, estimate or confidence claim from work. Decide what's wrong with how it handles uncertainty, or whether it's fine.",
  how: [
    "Each round: an estimate and how it was made.",
    "Pick the problem with its uncertainty, or say it's honest.",
    "100 points for the right call. The reveal shows the numbers.",
  ],
  question: "What's wrong with how sure this is?",
  noneLabel: "It's honest about its uncertainty",
  lessons: {
    "calib-range": {
      title: "Give a range, not just a point",
      summary:
        "A single number ('RM 4.2m') hides how uncertain it is. A range with its confidence ('RM 3.8m to 4.6m, 80% likely') lets people plan for the bad case.",
      defend: "Report a range and its confidence level alongside the best guess.",
    },
    "calib-overconfident": {
      title: "Check how often '90% sure' was right",
      summary:
        "If your 90% ranges caught the real value only six times in ten, they were too narrow. Most people's are. Track your past ranges and widen them until the hit rate matches.",
      defend: "Score past forecasts: the share of real values inside your X% ranges should be close to X%.",
    },
    "calib-small-sample": {
      title: "Small samples mean wide ranges",
      summary:
        "A rate from 20 customers can easily be 15 points off. The fewer the observations, the wider the honest range.",
      defend: "Show the sample size and a range that reflects it; wait for more data before big decisions.",
    },
    "calib-false-precision": {
      title: "Decimals aren't accuracy",
      summary:
        "'Churn will be 4.37%' from a rough model suggests precision it doesn't have. Extra digits make a guess look like a measurement.",
      defend: "Round to the precision the method supports, and say how it was estimated.",
    },
    "calib-base-rate": {
      title: "Start from how often it usually happens",
      summary:
        "Before judging a single case, ask how often things like it succeed. Most projects run late; most new products don't hit year-one targets. An estimate far above the base rate needs strong evidence.",
      defend: "Anchor on the base rate from similar past cases, then adjust for what's truly different.",
    },
    "calib-fine": {
      title: "An honest estimate",
      summary:
        "A best guess with a range, its confidence level, a sensible sample and a track record of being about as right as it claims is what good looks like.",
      defend: "Keep reporting estimates this way, and keep scoring them.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "point-forecast",
      source: "Quarterly plan",
      situation: "The forecast slide says next quarter's sales will be RM 4.2 million. Last year the same model was off by 8% to 15% each quarter.",
      options: [
        { t: "It needs a range, roughly RM 3.6m to 4.8m given past errors", right: true },
        { t: "It needs more decimal places" },
        { t: "It's too low: round up to RM 5m" },
      ],
      why: "Past errors of 8 to 15% mean the real figure could plausibly be about RM 3.6m to 4.8m (4.2 × 0.85 to 4.2 × 1.15). A single number lets people plan as if RM 4.2m were certain.",
      lesson: "calib-range",
    },
    {
      id: "delivery-date",
      source: "Project update",
      situation: "The data platform migration \"will be done on 14 March\". It has 40 tasks, a third of them never done before by the team.",
      options: [
        { t: "It's fine: the plan is detailed" },
        { t: "Give a likely window (e.g. mid-March to late April) and what drives the late end", right: true },
        { t: "Move the date to 1 March to build urgency" },
      ],
      why: "With a third of the work new to the team, one date is false certainty. A window, and the tasks that could push it, lets others plan around it.",
      lesson: "calib-range",
    },
    {
      id: "ninety-percent",
      source: "Forecast review",
      situation: "Last year the team gave 20 forecasts with \"90% confidence\" ranges. The real value landed inside the range 12 times.",
      options: [
        { t: "That's normal for 90% ranges" },
        { t: "The forecasts were too pessimistic" },
        { t: "The ranges are too narrow", right: true },
      ],
      why: "A calibrated 90% range catches the real value about 18 times in 20. Catching 12 (60%) means the ranges are much too narrow, the usual overconfidence. Widen them.",
      lesson: "calib-overconfident",
    },
    {
      id: "always-sure",
      source: "Sales leads model",
      situation: "The model labels leads \"95% likely to buy\". Of 400 leads with that label last quarter, 220 bought.",
      options: [
        { t: "Fine: most of them bought" },
        { t: "The scores are overconfident and need recalibrating", right: true },
        { t: "Sales should try harder with those leads" },
      ],
      why: "220 ÷ 400 = 55%. A label of 95% should mean about 380 buyers. Reps planning on the label will badly over-forecast; the scores need recalibrating against what actually happened.",
      lesson: "calib-overconfident",
    },
    {
      id: "pilot-20",
      source: "Pilot results",
      situation: "A new onboarding flow was tried with 20 customers; 14 activated (70%), versus 55% usually. The proposal says activation will rise to 70%.",
      options: [
        { t: "With 20 customers, the true rate could be anywhere from about 50% to 85%; test with more before promising 70%", right: true },
        { t: "70% is a measured number, so it's safe" },
        { t: "The pilot proves nothing: ignore it" },
      ],
      why: "With 20 customers, one person is 5 percentage points. A rough 95% range for 14/20 is about 48% to 86%, which still includes 55%. Promising exactly 70% overstates what the pilot shows.",
      lesson: "calib-small-sample",
    },
    {
      id: "branch-rate",
      source: "Branch ranking",
      situation: "A new branch with 9 loans has a 0% default rate and tops the ranking above branches with thousands of loans.",
      options: [
        { t: "Copy the new branch's approach everywhere" },
        { t: "Show loan counts and ranges, or hold the branch out until it has more loans", right: true },
        { t: "Fine: 0% is 0%" },
      ],
      why: "With 9 loans, 0 defaults is quite likely even at a normal 3% rate (0.97⁹ ≈ 76%). Ranking it top on that is luck; show the sample size.",
      lesson: "calib-small-sample",
    },
    {
      id: "decimals",
      source: "Board paper",
      situation: "\"Customer churn next year will be 4.37%.\" The estimate comes from a rough spreadsheet using last year's rate and a guess about a price rise.",
      options: [
        { t: "It needs more decimals" },
        { t: "Say 'about 4 to 5%' and how it was estimated", right: true },
        { t: "Fine: it's a calculation" },
      ],
      why: "Two decimal places suggest a precise model; it's a rough guess. 'About 4 to 5%' says what the method can support.",
      lesson: "calib-false-precision",
    },
    {
      id: "market-size",
      source: "Business case",
      situation: "\"The addressable market is RM 1,284,562,000.\" It comes from multiplying three estimates, each 'roughly' known.",
      options: [
        { t: "Fine: the arithmetic is right" },
        { t: "Round it up to RM 1.3bn and stop there" },
        { t: "State it as roughly RM 1 to 2 billion and show the three assumptions", right: true },
      ],
      why: "Multiplying three rough numbers multiplies their uncertainty. Nine significant figures pretend otherwise; a rounded range with the assumptions shown is honest.",
      lesson: "calib-false-precision",
    },
    {
      id: "new-product",
      source: "Launch plan",
      situation: "The team is \"80% confident\" their new app will hit 100,000 users in year one. Of the company's last ten launches, two hit their year-one target.",
      options: [
        { t: "Start nearer the 20% track record and explain what makes this launch different", right: true },
        { t: "80% is fine: this team is better" },
        { t: "Drop the target to 10,000 users" },
      ],
      why: "Two in ten launches hit target, a 20% base rate. 80% confidence needs strong reasons this one is different; otherwise start near 20% and adjust.",
      lesson: "calib-base-rate",
    },
    {
      id: "fraud-alert",
      source: "Fraud team",
      situation: "A test flags fraud correctly 99% of the time. 1 in 1,000 transactions is fraud. An analyst says a flagged transaction is \"99% likely fraud\".",
      options: [
        { t: "That's right: the test is 99% accurate" },
        { t: "It's only about 9% likely: most flags come from the 999 honest transactions", right: true },
        { t: "It's 50%: either fraud or not" },
      ],
      why: "Per 100,000 transactions: 100 frauds, 99 flagged; 99,900 honest, 1% flagged = 999. So 99 of 1,098 flags are fraud, about 9%. The low base rate dominates.",
      lesson: "calib-base-rate",
    },
    {
      id: "honest-forecast",
      source: "Monthly demand forecast",
      situation: "\"Best guess 12,000 units; 80% range 10,500 to 13,800.\" Over the last two years, 19 of 24 months landed inside the 80% range.",
      options: [
        { t: "Drop the range: managers want one number" },
        { t: "The range is too wide" },
        { t: "Add decimal places to the best guess" },
      ],
      why: "19 of 24 is 79%, right on 80%. A best guess, a range and a track record that matches its confidence: that's a calibrated forecast.",
      lesson: "calib-fine",
    },
  ],
};

export default GAME;
