// Data science and machine learning: models that look great in a notebook
// and fail in real use. Leakage, overfitting, imbalance, drift, fairness.

const GAME = {
  slug: "model-check",
  name: "Too Good to Be True",
  pillar: "ml",
  blurb:
    "99% accuracy on fraud. A churn model that knew who cancelled. A forecast that aced last year and missed this month. Find why the model's score is too good, or why it broke in real use.",
  intro:
    "A model's score in a notebook is a claim, not a result. Leaked answers, a test set that's too easy, the wrong metric for rare events and a world that moved on all produce models that look brilliant and fail in use. Each round is a model someone wants to put live. Check it.",
  how: [
    "Each round: a model, how it was built and tested, and its score.",
    "Pick the problem that makes the score misleading, or the fix that's needed.",
    "100 points for the best call. The reveal says what's really going on.",
  ],
  question: "What's the problem?",
  noneLabel: "It's sound: put it live",
  lessons: {
    leakage: {
      title: "Leakage: the answer is in the inputs",
      summary:
        "If a feature is only known after the outcome (or is the outcome in disguise), the model learns to read the answer. It scores brilliantly in testing and is useless in practice.",
      defend: "For every feature, ask: would we know this at the moment we need the prediction? If not, remove it.",
    },
    overfitting: {
      title: "Overfitting: learning the noise",
      summary:
        "A flexible model can memorise its training data, including random quirks. It looks perfect on data it has seen and does much worse on new data.",
      defend: "Judge models only on data they haven't seen, prefer simpler models when scores are close, and get more data before more complexity.",
    },
    imbalance: {
      title: "Accuracy lies on rare events",
      summary:
        "If 1% of transactions are fraud, a model that says \"never fraud\" is 99% accurate and catches nothing. Accuracy hides what matters when one class is rare.",
      defend: "For rare events, look at precision (how many alerts are real) and recall (how many real cases are caught), and compare with a dumb baseline.",
    },
    "time-split": {
      title: "Test like you'll use it: forward in time",
      summary:
        "Splitting time-based data at random lets the model learn from the future to predict the past. In use, it only ever has the past.",
      defend: "For forecasts and anything time-based, train on earlier data and test on later data.",
    },
    drift: {
      title: "The world moves on",
      summary:
        "A model learns the patterns of its training period. New products, prices, customer behaviour or a pandemic change them, and accuracy decays quietly.",
      defend: "Monitor live accuracy and input distributions, and retrain on recent data when they shift.",
    },
    fairness: {
      title: "Proxies bring bias back",
      summary:
        "Removing gender or race from the inputs doesn't make a model fair if other features (postcode, name, school) stand in for them. Past decisions with bias teach the model the same bias.",
      defend: "Check outcomes by group, look for proxy features, and question whether past decisions are a fair target to learn from.",
    },
    baseline: {
      title: "Beat a simple baseline first",
      summary:
        "A complex model is only worth it if it beats the simple rule people already use (last year's figure, the average, a two-line rule). Often it barely does.",
      defend: "Always report the baseline's score next to the model's, and weigh the gain against the cost of running the model.",
    },
    "fair-model": {
      title: "A sound model, soundly tested",
      summary:
        "A model with inputs known at prediction time, a forward-in-time test, the right metric, a clear gain over the baseline and monitoring in place is ready.",
      defend: "When those checks hold, ship it and keep monitoring.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "churn-leak",
      source: "Churn model",
      situation:
        "A model predicting which customers will cancel next month scores 98% accuracy. Its most important feature is \"number of days since last login\", taken from the latest snapshot.",
      facts: ["The snapshot was taken after the month ended, when cancelled customers' accounts had been closed."],
      options: [
        { t: "Accuracy is the wrong metric" },
        { t: "The feature comes from after the outcome: cancelled accounts stop logging in because they cancelled", right: true },
        { t: "The model needs more features" },
      ],
      why: "Using a snapshot from after the month means cancelled customers have long gaps since login because they already cancelled. The model reads the answer. Build features only from data available before the month starts.",
      lesson: "leakage",
    },
    {
      id: "fraud-accuracy",
      source: "Fraud model",
      situation: "A fraud model is 99.2% accurate on the test set. Fraud is 0.8% of transactions.",
      options: [
        { t: "Excellent: put it live" },
        { t: "Retrain with more trees" },
        { t: "Saying \"not fraud\" every time also scores 99.2%; check how much fraud it actually catches", right: true },
      ],
      why: "With 0.8% fraud, a model that never flags anything is 99.2% accurate. The score says nothing. Recall (share of fraud caught) and precision (share of alerts that are fraud) are what matter.",
      lesson: "imbalance",
    },
    {
      id: "train-perfect",
      source: "Price model",
      situation: "A deep model predicting installation time is within 10% of the real time on 99% of its training jobs, but on only 61% of new jobs. A simple linear model manages 78% on both.",
      options: [
        { t: "Use the linear model: the deep one memorised the training jobs", right: true },
        { t: "Use the deep model: 99% is far better" },
        { t: "Average the two models' training scores" },
      ],
      why: "The gap between 99% on seen data and 61% on new data is overfitting: it learned the quirks of specific jobs. Only scores on unseen data count, and there the simple model wins.",
      lesson: "overfitting",
    },
    {
      id: "random-split-forecast",
      source: "Demand forecast",
      situation:
        "A daily demand forecast was tested by shuffling two years of days and holding out 20% at random. Its error is tiny. In its first live month, it's much worse.",
      options: [
        { t: "Live data is noisier, nothing to do" },
        { t: "The random split let it learn from days after the ones it predicted; test on the last months instead", right: true },
        { t: "It needs more training data" },
      ],
      why: "With a random split, a held-out Tuesday sits between a known Monday and Wednesday, so predicting it is easy. Live, the model never sees tomorrow. Train on earlier months and test on later ones to get an honest error.",
      lesson: "time-split",
    },
    {
      id: "drift-prices",
      source: "Live monitoring",
      situation:
        "A model predicting which quotes will be accepted worked well for a year. Since prices rose 12% in September, its predictions are steadily getting worse.",
      options: [
        { t: "Retrain on recent quotes, and add monitoring that alerts when accuracy or inputs shift", right: true },
        { t: "Switch it off for good" },
        { t: "Ignore it: it was accurate for a year" },
      ],
      why: "Customers react differently at the new prices, so the patterns the model learned are out of date. Retraining on recent data fixes this time; monitoring catches the next shift early.",
      lesson: "drift",
    },
    {
      id: "postcode-proxy",
      source: "Credit model",
      situation:
        "A model approving trade credit for small businesses doesn't use the owner's race or religion. Approval rates still differ a lot between communities, and postcode is a top feature.",
      options: [
        { t: "It can't be biased: those fields aren't used" },
        { t: "Postcode can stand in for community; check outcomes by group and test the model without it", right: true },
        { t: "Add race as a feature to balance it" },
      ],
      why: "Postcode often tracks community, so the model can rebuild what was removed. Check approval and error rates by group, test whether postcode adds real credit information, and consider whether past approvals were fair targets.",
      lesson: "fairness",
    },
    {
      id: "hiring-history",
      source: "HR screening",
      situation: "A model screens CVs, trained on ten years of past hiring decisions. In those years, the team hired very few women.",
      options: [
        { t: "Fine: it learns what good hires look like" },
        { t: "Remove names from CVs and it will be fair" },
        { t: "It learns past decisions, including their bias; past hiring isn't a fair target without checks", right: true },
      ],
      why: "The model is trained to copy past decisions. If those were biased, it will be too, through clues like clubs, schools or wording. Removing names isn't enough. Check outcomes by group, and question what \"good hire\" labels really measured.",
      lesson: "fairness",
    },
    {
      id: "baseline-forecast",
      source: "Forecast pitch",
      situation:
        "A machine-learning sales forecast has an average error of 8.1%. The planners' current method (same month last year, plus 5%) has an error of 8.4%. The model needs a data scientist to maintain.",
      options: [
        { t: "Adopt it: it's more accurate" },
        { t: "Probably not worth it yet: 0.3 points better than the simple rule, at a real running cost", right: true },
        { t: "Neither: forecasts are always wrong" },
      ],
      why: "Compared with the baseline, the gain is tiny, and the model brings maintenance, monitoring and explanations. Report the baseline next to every model; here, improve the simple rule or look for a bigger gain first.",
      lesson: "baseline",
    },
    {
      id: "fair-sound",
      source: "Reorder model",
      situation:
        "A model suggests reorder quantities. Inputs are sales up to last night and supplier lead times. It was trained on 2023–2025 and tested on 2026 so far: stock-outs fall 30% against the current rule with no rise in stock held. Weekly accuracy monitoring is set up.",
      options: [
        { t: "It should use a random test split" },
        { t: "Accuracy might drift one day, so wait" },
        { t: "Stock-outs are the wrong metric" },
      ],
      why: "Inputs are known when needed, the test is forward in time, it beats the current rule clearly on the metric that matters with a guardrail (stock held), and monitoring is in place. All models can drift; that's what the monitoring is for. It's sound.",
      lesson: "fair-model",
    },
    {
      id: "duplicate-leak",
      source: "Image model",
      situation:
        "A model spotting damaged blinds in photos scores 97% in testing but 70% on new photos. Many products were photographed several times from slightly different angles, and photos were split at random.",
      options: [
        { t: "The new photos are lower quality" },
        { t: "Photos of the same item ended up in both training and test, so testing was too easy", right: true },
        { t: "Damaged blinds are rare" },
      ],
      why: "Near-identical photos of one item on both sides of the split let the model recognise the item rather than the damage. Split by product (all photos of an item on one side) to get an honest score.",
      lesson: "leakage",
    },
    {
      id: "rare-recall",
      source: "Warranty claims",
      situation:
        "A model flags warranty claims for review; 2% of claims are fraudulent. It flags 400 claims a month, of which 20 are fraud, and catches 20 of the 25 fraudulent claims a month.",
      options: [
        { t: "It catches 80% of fraud, but 95% of flags are false; check whether reviewers can handle 400 flags", right: true },
        { t: "It's 95% wrong: scrap it" },
        { t: "It's 80% accurate" },
      ],
      why: "Recall is 20 / 25 = 80%; precision is 20 / 400 = 5%. Whether that's good depends on the cost of reviewing 380 false flags against the fraud caught. Both numbers are needed; neither is \"accuracy\".",
      lesson: "imbalance",
    },
    {
      id: "covid-trained",
      source: "Store footfall model",
      situation: "A footfall model for store staffing was trained on 2020–2021 data. In 2026 it keeps under-staffing weekends.",
      options: [
        { t: "Add more features" },
        { t: "Ask stores to send fewer people home" },
        { t: "It learned lockdown-era patterns; retrain on recent data and monitor", right: true },
      ],
      why: "Shopping patterns in 2020–2021 were nothing like today's weekends. The model is accurate about a world that no longer exists. Retrain on recent data and watch live error so the next change is caught.",
      lesson: "drift",
    },
  ],
};

export default GAME;
