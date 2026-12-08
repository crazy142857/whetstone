// Machine learning: a model that worked at launch quietly gets worse.
// Spot data drift, concept drift, broken inputs, feedback loops and
// seasonal changes, and pick the right response.

const GAME = {
  slug: "drift-watch",
  name: "Drift Watch",
  pillar: "ml",
  blurb:
    "The model was 90% accurate at launch. Six months on, nobody's sure. Read the monitoring numbers and decide: retrain, fix a broken input, wait out the season, or leave it alone.",
  intro:
    "A model learns from the past and is used on the future. When the future stops looking like the past (new customers, new products, a broken feed, a change in behaviour), the model gets worse without any error message. Each round is a monitoring report. Work out what's happening and what to do.",
  how: [
    "Each round: a model in production and what monitoring shows.",
    "Pick the explanation or action the numbers support.",
    "100 points for the right call. The reveal explains why.",
  ],
  question: "What's going on?",
  noneLabel: "Nothing's wrong: leave it",
  lessons: {
    "input-drift": {
      title: "The inputs moved",
      summary:
        "When the people or cases the model sees change (a new region, a new channel, younger customers), it's working outside what it learned from, even if the rules of the world haven't changed.",
      defend: "Compare the distribution of each input now with the training data, and retrain or add data when they've moved apart.",
    },
    "concept-drift": {
      title: "The world changed",
      summary:
        "Sometimes the inputs look the same but what they mean changes: a new competitor, a policy change, a new fraud trick. The old patterns stop predicting the outcome.",
      defend: "Track the model's accuracy on recent, labelled cases, not just its inputs. A drop with steady inputs points to a changed world.",
    },
    "broken-feature": {
      title: "A broken input, not a changed world",
      summary:
        "A column that suddenly fills with zeros, nulls or a default value after a system change can wreck a model overnight. That's a pipeline bug, and retraining on it makes things worse.",
      defend: "Alert on sudden jumps in missing or default values per input, and fix the feed before touching the model.",
    },
    "feedback-loop": {
      title: "The model changes its own data",
      summary:
        "When a model's decisions decide which outcomes you get to see (only approved loans can default, only flagged cases get checked), the next training set is shaped by the old model.",
      defend: "Keep a small random sample outside the model's control (a holdout) so you can still see the true outcome.",
    },
    "seasonal": {
      title: "Seasons aren't drift",
      summary:
        "Sales jump at Hari Raya and Chinese New Year every year. A model that's seen several years expects it; a change that matches last year's season isn't a reason to retrain.",
      defend: "Compare with the same period last year before calling a change drift.",
    },
    "drift-fair": {
      title: "Small wobbles are normal",
      summary:
        "Accuracy moves a point or two from week to week by chance. Retraining every time it dips chases noise and can make things worse.",
      defend: "Set an alert threshold from the normal week-to-week range, and act when it's crossed for more than a week or two.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "new-region",
      source: "Credit scoring model",
      situation:
        "The model was trained on Klang Valley applicants. Since the bank opened in Sabah, 30% of applicants come from there, and approval quality has dropped for them only.",
      options: [
        { t: "Sabah applicants are riskier: stop lending there" },
        { t: "The model is seeing applicants unlike its training data: get Sabah data and retrain or build a separate model", right: true },
        { t: "A random dip: wait and see" },
      ],
      why: "The drop is in one group the model never learned from. That's input drift. Sabah applicants may be perfectly good borrowers whose income patterns differ; the model just hasn't seen them.",
      lesson: "input-drift",
    },
    {
      id: "zeros",
      source: "Delivery time prediction",
      situation:
        "Predicted delivery times jumped overnight for every order. Monitoring shows the 'distance_km' input has been 0 for 100% of orders since yesterday's app release.",
      options: [
        { t: "Retrain on the latest data" },
        { t: "Customers have moved closer" },
        { t: "Fix the app's distance feed, and fall back to the previous prediction until it's fixed", right: true },
      ],
      why: "A real-world input doesn't go to exactly 0 for every order overnight. That's a broken feed. Retraining on zeros would teach the model distance doesn't matter.",
      lesson: "broken-feature",
    },
    {
      id: "fraud-trick",
      source: "Card fraud model",
      situation:
        "Inputs look the same as last quarter: same mix of merchants, amounts and times. But the share of fraud the model catches fell from 85% to 60%. Investigators report a new scam using small test payments.",
      options: [
        { t: "The fraudsters changed tactics: label the new cases and retrain", right: true },
        { t: "The inputs haven't changed, so the model is fine" },
        { t: "A broken input feed" },
      ],
      why: "Steady inputs with falling accuracy, plus a new scam, is concept drift: the same patterns now mean something different. Labelled examples of the new trick are what the model needs.",
      lesson: "concept-drift",
    },
    {
      id: "raya",
      source: "Weekly demand forecast",
      situation:
        "Demand for cooking oil and flour is 70% above normal in the two weeks before Hari Raya. The data team wants to retrain urgently. Last year the same two weeks were 65% above normal.",
      options: [
        { t: "Retrain now: demand has drifted" },
        { t: "Check the forecast already includes the festive season; it matches last year, so it's not drift", right: true },
        { t: "A broken sales feed" },
      ],
      why: "A jump that matches the same weeks last year (+70% against +65%) is seasonal. A model trained on several years should expect it. If the forecast missed it, add holiday features; don't treat it as a new world.",
      lesson: "seasonal",
    },
    {
      id: "approved-only",
      source: "Loan default model, retrained yearly",
      situation:
        "Each year the model is retrained on last year's loans. It keeps getting more confident that applicants under 25 are risky, but the bank has approved almost nobody under 25 for three years.",
      options: [
        { t: "Under-25s really are getting riskier" },
        { t: "The model only sees outcomes for people it approved: approve a small random sample to see the truth", right: true },
        { t: "A seasonal pattern" },
      ],
      why: "You can't see an under-25 default if no under-25 got a loan. The model keeps learning from its own decisions. A small, controlled random sample of approvals breaks the loop.",
      lesson: "feedback-loop",
    },
    {
      id: "wobble",
      source: "Churn model dashboard",
      situation:
        "Accuracy this week is 86%. Over the past six months it's ranged between 85% and 89% week to week. Inputs look stable.",
      options: [
        { t: "Accuracy fell: retrain" },
        { t: "Concept drift has started" },
        { t: "A broken input" },
      ],
      why: "86% is inside the normal 85 to 89% range, with stable inputs. It's noise. Retraining every dip wastes effort and can make the model worse.",
      lesson: "drift-fair",
    },
    {
      id: "new-channel",
      source: "Product recommendation model",
      situation:
        "Click-through on recommendations fell from 6% to 3.5% after the company started selling through a TikTok shop. Desktop and app shoppers still click at 6%; TikTok shoppers click at 1%.",
      options: [
        { t: "The recommendation model is broken everywhere" },
        { t: "A new kind of shopper the model wasn't trained on; the overall drop is the mix", right: true },
        { t: "It's seasonal" },
      ],
      why: "Existing channels are unchanged at 6%. The new channel's shoppers behave differently and pull the average down. It's input drift in one segment: train on TikTok shoppers, or treat them separately.",
      lesson: "input-drift",
    },
    {
      id: "unit-change",
      source: "Energy use model for buildings",
      situation:
        "Since Monday, predictions for one building are wildly off. Its 'floor_area' input changed from about 2,400 to about 25,800 after the facilities system was updated.",
      options: [
        { t: "The building was extended" },
        { t: "Floor area is now in square feet, not square metres: fix the unit in the feed", right: true },
        { t: "Retrain the model with the new values" },
      ],
      why: "25,800 / 2,400 is about 10.76, the number of square feet in a square metre. The building didn't grow tenfold overnight; the feed changed units. Fix the input, not the model.",
      lesson: "broken-feature",
    },
    {
      id: "policy-change",
      source: "Insurance claims model",
      situation:
        "A new law now requires a police report for every car claim over RM5,000. Inputs look the same, but the model's predictions of which claims will be paid have become much less accurate.",
      options: [
        { t: "The rules for paying claims changed: retrain on claims since the new law", right: true },
        { t: "A broken input" },
        { t: "A normal weekly wobble" },
      ],
      why: "What makes a claim payable changed, even though the claims look the same. That's concept drift, caused by a known event, so the fix is data from after the change.",
      lesson: "concept-drift",
    },
    {
      id: "flagged-checks",
      source: "Tax audit selection model",
      situation:
        "Only companies the model flags get audited, and the model is retrained on audit results. Each year it flags the same industries more, and finds slightly less tax per audit.",
      options: [
        { t: "Those industries are cheating more" },
        { t: "The model only learns from audits it chose: add a random sample of audits", right: true },
        { t: "A seasonal pattern" },
      ],
      why: "The model never sees what happens in industries it doesn't flag, so it keeps confirming itself while missing new problems elsewhere. A random sample of audits shows the true picture.",
      lesson: "feedback-loop",
    },
    {
      id: "steady",
      source: "Monthly model review",
      situation:
        "The stock-out model's inputs match the training data, and its accuracy on last month's labelled cases is 91%, the same as at launch. The team asks whether to retrain anyway 'to be safe'.",
      options: [
        { t: "Retrain: models always degrade" },
        { t: "Replace it with a newer algorithm" },
        { t: "Input drift has started" },
      ],
      why: "Same inputs, same accuracy as at launch: nothing to fix. Keep monitoring and retrain on a schedule or when the numbers move, not on a hunch.",
      lesson: "drift-fair",
    },
  ],
};

export default GAME;
