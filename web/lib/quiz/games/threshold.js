// Machine learning: a model gives scores; people pick the threshold. Each
// round weighs the cost of each kind of mistake, review capacity and base
// rates. Arithmetic is worked in every reveal.

const GAME = {
  slug: "threshold",
  name: "Set the Threshold",
  pillar: "ml",
  blurb:
    "The model scores every claim from 0 to 1. Where do you draw the line? Weigh a missed fraud against a wasted review, fit the team's capacity, and find out why most alerts are false when the event is rare.",
  intro:
    "A model rarely says yes or no. It gives a score, and someone decides the cut-off. That choice matters as much as the model: it sets how many cases are caught, how many false alarms people chase, and what it all costs. Each round is a model already built. Set it to work well.",
  how: [
    "Each round: a model's scores, what each kind of mistake costs, and the options.",
    "Pick the threshold or setup that works best for the business.",
    "100 points for the best call. The reveal shows the arithmetic.",
  ],
  question: "Which threshold is best?",
  lessons: {
    "error-costs": {
      title: "Price each kind of mistake",
      summary:
        "A missed fraud and a wasted review don't cost the same. The best threshold is the one with the lowest total cost, which is rarely the default 0.5.",
      defend: "Put a cost on false alarms and on misses, and pick the threshold with the lowest total cost (or highest expected value).",
    },
    "fit-capacity": {
      title: "Fit the people who act on it",
      summary:
        "If a model flags 900 cases a week for a team that can review 200, most flags are never looked at, and the team stops trusting it.",
      defend: "Set the threshold so the number of flags matches the capacity to act on them, and revisit it when either changes.",
    },
    "rare-alerts": {
      title: "Rare events mean mostly false alarms",
      summary:
        "When only 1% of cases are real, even a good model's alerts are mostly false: false alarms on the 99% outnumber hits on the 1%. That's arithmetic, not a broken model.",
      defend: "Work out precision at the real base rate before launch, and tell users what share of alerts to expect to be real.",
    },
    "review-band": {
      title: "Two thresholds and a human band",
      summary:
        "One cut-off forces every case into yes or no. Two cut-offs give three bands: automatic at the confident ends, and people for the uncertain middle.",
      defend: "Automate only where the score is confident, and send the middle band to a person.",
    },
    calibration: {
      title: "A score isn't a probability until it's calibrated",
      summary:
        "Many models give scores that rank cases well but don't match real frequencies: cases scored 0.8 may turn out positive 35% of the time. Using raw scores as probabilities gives wrong costs and forecasts.",
      defend: "Check what share of cases at each score are really positive, and calibrate before using scores as probabilities.",
    },
  },
  scenarios: [
    {
      id: "fraud-costs",
      source: "Claims fraud model",
      situation: "100 frauds a month among 20,000 claims. A missed fraud costs RM 2,000; reviewing a false alarm costs RM 20.",
      table: {
        columns: ["threshold", "frauds caught", "false alarms"],
        rows: [["0.9", "40", "50"], ["0.5", "80", "600"], ["0.2", "95", "4,000"]],
      },
      options: [{ t: "0.9" }, { t: "0.5", right: true }, { t: "0.2" }],
      why: "0.9: 60 missed × 2,000 + 50 × 20 = RM 121,000. 0.5: 20 × 2,000 + 600 × 20 = RM 52,000. 0.2: 5 × 2,000 + 4,000 × 20 = RM 90,000. The middle threshold costs least.",
      lesson: "error-costs",
    },
    {
      id: "capacity",
      source: "Warranty claims review",
      situation: "The review team can check about 200 claims a week.",
      table: {
        columns: ["threshold", "claims flagged a week", "share of fraud caught"],
        rows: [["0.9", "40", "30%"], ["0.3", "900", "95%"], ["0.7", "180", "70%"]],
      },
      options: [{ t: "0.9" }, { t: "0.3" }, { t: "0.7", right: true }],
      why: "At 0.3 the team can look at only 200 of 900 flags, so most of the extra catches are never reviewed. At 0.9 they're idle with 40 and catch 30%. 0.7 fills their week (180) and catches 70%.",
      lesson: "fit-capacity",
    },
    {
      id: "machine-alerts",
      source: "Predictive maintenance",
      situation: "2,000 machines; about 1% (20) fail in a month. The model catches 90% of failures and wrongly alerts on 5% of healthy machines. Engineers ask: when an alert fires, how often is it real?",
      question: "What share of alerts are real failures?",
      options: [{ t: "About 90%" }, { t: "About 15%", right: true }, { t: "About 50%" }],
      why: "Real alerts: 90% of 20 = 18. False alerts: 5% of 1,980 healthy machines = 99. So 18 of 117 alerts are real, about 15%. Engineers should expect most alerts to be false and plan quick checks, not overhauls.",
      lesson: "rare-alerts",
    },
    {
      id: "leads-ev",
      source: "Sales call list",
      situation: "Calling a lead costs RM 15. A converted lead brings RM 400 profit. The model groups leads into bands with known conversion rates.",
      table: {
        columns: ["band", "conversion rate"],
        rows: [["A", "20%"], ["B", "5%"], ["C", "2%"]],
      },
      question: "Which bands should sales call?",
      options: [{ t: "Only A" }, { t: "A and B", right: true }, { t: "All three" }],
      why: "Expected profit per call: A = 0.20 × 400 − 15 = RM 65; B = 0.05 × 400 − 15 = RM 5; C = 0.02 × 400 − 15 = −RM 7. Call A and B; C loses money on average.",
      lesson: "error-costs",
    },
    {
      id: "auto-block",
      source: "Account security",
      situation: "A model scores logins for account takeover. Blocking a real customer's account is costly (angry customer, support calls), and missing a takeover is costly too.",
      question: "What's the best setup?",
      options: [
        { t: "Block above a high score, ask for a one-time code in the middle band, allow the rest", right: true },
        { t: "Block everything above 0.5" },
        { t: "Allow everything and review logs weekly" },
      ],
      why: "Blocking only the clear cases keeps false blocks rare; a one-time code for the uncertain middle stops most takeovers at small cost to real customers. A single cut-off forces a bad trade either way.",
      lesson: "review-band",
    },
    {
      id: "loan-bands",
      source: "Trade credit approvals",
      situation: "A model scores credit applications from small business customers. The credit team has time for about a quarter of applications.",
      question: "What's the best setup?",
      options: [
        { t: "Approve above 0.5, decline below" },
        { t: "Send every application to the credit team" },
        { t: "Auto-approve clear lows, auto-decline clear highs, send the uncertain middle quarter to the team", right: true },
      ],
      why: "Two thresholds put people where they add most: the uncertain middle, sized to the team's time. One cut-off decides close cases by a coin's width; reviewing everything wastes the model.",
      lesson: "review-band",
    },
    {
      id: "uncalibrated",
      source: "Expected loss forecast",
      situation: "Finance multiplies each invoice's model score by its value to forecast bad debt, treating a score of 0.8 as an 80% chance of default. Last year, of invoices scored around 0.8, 35% defaulted.",
      question: "What's wrong?",
      options: [
        { t: "Nothing: the model ranks invoices well" },
        { t: "The scores aren't calibrated; map them to real default rates before forecasting", right: true },
        { t: "The threshold should be 0.35" },
      ],
      why: "The model ranks risk well, but its numbers aren't real probabilities: 0.8 meant 35%. Using raw scores overstates bad debt badly. Calibrate (map scores to observed rates) before using them as probabilities.",
      lesson: "calibration",
    },
    {
      id: "retrain-shift",
      source: "After retraining",
      situation: "The fraud model was retrained on new data. With the same threshold of 0.6, it now flags three times as many claims, and the review team is swamped.",
      question: "What's the best fix?",
      options: [
        { t: "Hire more reviewers" },
        { t: "Roll back to the old model" },
        { t: "Re-set the threshold for the new model's scores, to match review capacity and costs", right: true },
      ],
      why: "A new model's scores are on a different scale, so an old threshold means something different. Re-set it (and check calibration) whenever the model changes.",
      lesson: "fit-capacity",
    },
    {
      id: "spam-filter",
      source: "Customer email routing",
      situation: "A model moves incoming customer emails it thinks are spam to a junk folder nobody checks. A real order email sent to junk can lose a sale; spam in the inbox costs a few seconds to delete.",
      question: "Where should the threshold sit?",
      options: [
        { t: "High: only move emails the model is very sure are spam", right: true },
        { t: "Low: catch as much spam as possible" },
        { t: "At 0.5, the default" },
      ],
      why: "A false positive (a real order in junk) costs far more than a miss (spam in the inbox). So the threshold should be high, accepting some spam to protect real emails.",
      lesson: "error-costs",
    },
    {
      id: "retention-offer",
      source: "Churn model",
      situation: "A RM 30 retention voucher goes to customers the model flags. A lost customer costs about RM 600 in profit, and the voucher keeps about a third of real churners.",
      question: "Which matters more when setting the threshold?",
      options: [
        { t: "Precision: don't waste vouchers" },
        { t: "Accuracy over all customers" },
        { t: "Recall: reach more churners, even with many wasted vouchers", right: true },
      ],
      why: "Each real churner reached is worth about a third of 600 = RM 200 saved, against RM 30 for each voucher. Even if only 1 in 5 flagged customers is a real churner, 5 vouchers (RM 150) save about RM 200. Lean towards catching more.",
      lesson: "error-costs",
    },
    {
      id: "attrition-flags",
      source: "HR attrition model",
      situation: "An attrition model flags 50 employees as likely to resign this year. Its precision is about 20%. A manager wants to stop giving the flagged people new projects.",
      question: "What should the manager understand?",
      options: [
        { t: "About 40 of the 50 will stay; treat it as a prompt for a conversation, not a verdict", right: true },
        { t: "The flagged people are leaving" },
        { t: "The model is useless at 20%" },
      ],
      why: "20% precision means about 10 of the 50 will actually leave and 40 won't. Acting as if all 50 are leaving would push some of the 40 out. Used as a prompt to talk, it's useful.",
      lesson: "rare-alerts",
    },
  ],
};

export default GAME;
