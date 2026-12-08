// Machine learning, hands-on: a model's feature list. Find the feature that
// leaks the answer, or pass a clean list. Made-up company and data.

const GAME = {
  slug: "leak-hunt",
  name: "Leak Hunt",
  pillar: "ml",
  blurb:
    "A churn model, a fraud model, a late-delivery model, each with its feature list. One feature quietly knows the answer before it happens. Find it before the model goes live, or clear a list that's clean.",
  intro:
    "Leakage is the commonest reason a model scores brilliantly in testing and fails in real use: one input carries information that won't exist when the prediction is needed. Each round is a model and its features. Ask of every one: would we know this at the moment we predict?",
  how: [
    "Each round: what the model predicts, when it predicts it, and its features.",
    "Pick the feature that leaks the answer, or say the list is clean.",
    "100 points for the right call. Some lists really are fine.",
  ],
  question: "Which feature leaks?",
  noneLabel: "No leak: every feature is fine",
  lessons: {
    "after-the-fact": {
      title: "Recorded after the outcome",
      summary:
        "Some fields are only filled in because the outcome happened: a cancellation reason, a refund date, a collections flag. In historical data they sit next to the outcome, so the model learns to read them.",
      defend: "For each feature, check when it gets its value. If it's set at or after the outcome, it can't be an input.",
    },
    "future-window": {
      title: "A window that runs past the prediction",
      summary:
        "Aggregates like \"orders in the last 90 days\" are fine, unless the 90 days are counted from today rather than from the prediction date. Then they include the period being predicted.",
      defend: "Compute every rolling feature as of the prediction date, from data that existed then.",
    },
    "outcome-proxy": {
      title: "The answer in disguise",
      summary:
        "Some features are near-copies of the target: a status code that only exists for one outcome, a total that includes the amount being predicted, a team that only handles fraud cases.",
      defend: "Look at the features that predict best and ask why. A single feature that is almost perfect is usually the answer in disguise.",
    },
    "fit-on-all": {
      title: "Preparing data with the test set",
      summary:
        "Filling blanks, scaling or encoding categories using averages computed over all the data lets a little of the test set's information into training. Scores come out better than they will be.",
      defend: "Fit every preparation step on the training data only, then apply it unchanged to the test data.",
    },
    "clean-features": {
      title: "Known at prediction time",
      summary:
        "Features taken from before the prediction moment, computed as of that moment, and not set by the outcome are fine, however predictive they are. Strong isn't the same as leaky.",
      defend: "When every feature passes the \"would we know this then?\" test, the list is clean.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "churn-reason",
      source: "Churn model · predicts on the 1st of each month",
      situation: "Will a subscriber cancel during the coming month?",
      facts: ["Trained on last year's subscribers and whether they cancelled."],
      options: [
        { t: "Months since sign-up" },
        { t: "Support tickets in the last 30 days" },
        { t: "Cancellation reason", right: true },
        { t: "Plan price" },
      ],
      why: "A cancellation reason only exists for people who cancelled, and is filled in when they do. In training it's blank for every stayer, so the model learns \"has a reason = cancels\". On the 1st of the month, nobody has one yet.",
      lesson: "after-the-fact",
    },
    {
      id: "fraud-team",
      source: "Card fraud model · scores each payment as it happens",
      situation: "Is this payment fraudulent?",
      options: [
        { t: "Amount compared with the customer's usual" },
        { t: "Assigned investigation team", right: true },
        { t: "New device for this customer" },
        { t: "Time since the last payment" },
      ],
      why: "Payments only get an investigation team after someone suspected fraud, and almost all fraud cases have one. It's set after the payment, and it mostly encodes the answer.",
      lesson: "outcome-proxy",
    },
    {
      id: "late-delivery-window",
      source: "Late-delivery model · predicts when an order is placed",
      situation: "Will this order arrive late?",
      facts: ["The data team built features from a snapshot of the warehouse taken this week."],
      options: [
        { t: "Distance to the customer" },
        { t: "Courier's late deliveries in the last 30 days, counted back from this week", right: true },
        { t: "Items in the order" },
      ],
      why: "Counted back from this week, an old order's \"last 30 days\" covers weeks after it was placed, including how late its own delivery was. It must be counted back from each order's own date.",
      lesson: "future-window",
    },
    {
      id: "refund-date",
      source: "Returns model · predicts at checkout",
      situation: "Will this order be returned?",
      options: [
        { t: "Refund processed date", right: true },
        { t: "Customer's past return rate" },
        { t: "Product category" },
        { t: "Paid with a voucher" },
      ],
      why: "Refund dates exist only for returned orders and are set after the return. Past return rate, category and payment are all known at checkout.",
      lesson: "after-the-fact",
    },
    {
      id: "clean-churn",
      source: "Churn model · predicts on the 1st of each month",
      situation: "Will a business customer stop ordering in the next quarter? Every feature is computed as of the prediction date.",
      options: [
        { t: "Orders in the last 90 days" },
        { t: "Complaints in the last 90 days" },
        { t: "Change in order value versus the previous quarter" },
        { t: "Years as a customer" },
      ],
      why: "Every feature looks back from the prediction date and exists before the outcome. Complaints are strongly predictive, but that's what a good feature looks like, not a leak. The list is clean.",
      lesson: "clean-features",
    },
    {
      id: "total-includes",
      source: "Spend model · predicts in January",
      situation: "How much will each customer spend this year?",
      options: [
        { t: "Last year's spend" },
        { t: "Number of branches the customer has" },
        { t: "Lifetime spend, from the CRM's current value", right: true },
      ],
      why: "The CRM's current lifetime spend includes this year's spending, which is the thing being predicted. Use lifetime spend up to the prediction date.",
      lesson: "outcome-proxy",
    },
    {
      id: "impute-all",
      source: "House price model",
      situation: "Missing floor areas were filled with the average floor area of all 20,000 listings, before splitting into training and test sets. Which step leaks?",
      question: "What leaks?",
      options: [
        { t: "Using floor area at all" },
        { t: "Splitting into training and test sets" },
        { t: "Filling blanks with an average that includes the test listings", right: true },
      ],
      why: "The average used to fill blanks was computed with the test listings in it, so training saw a little of the test data. Small here, but with scaling, encodings and target averages the effect grows. Fit it on training data only.",
      lesson: "fit-on-all",
    },
    {
      id: "target-encoding",
      source: "Default model",
      situation: "Each branch was replaced by its default rate, calculated over all loans including the test set. Which step leaks?",
      question: "What leaks?",
      options: [
        { t: "Branch default rates computed with the test loans' outcomes", right: true },
        { t: "Using branch as a feature" },
        { t: "Testing on a separate set of loans" },
      ],
      why: "A branch's default rate computed over all loans includes the test loans' own outcomes, so each test loan partly reveals its answer. Compute encodings on training data only (and out-of-fold within it).",
      lesson: "fit-on-all",
    },
    {
      id: "clean-delivery",
      source: "Late-delivery model · predicts when an order is placed",
      situation: "Will this order arrive late? Rolling features are counted back from each order's own date.",
      options: [
        { t: "Courier's late rate in the 30 days before the order" },
        { t: "Public holiday in the next 3 days" },
        { t: "Delivery postcode" },
      ],
      why: "Late rate is counted back from the order date, the holiday calendar is known in advance, and the postcode is on the order. All are known when the order is placed. The list is clean.",
      lesson: "clean-features",
    },
    {
      id: "collections",
      source: "Late payment model · predicts when the invoice is issued",
      situation: "Will this invoice be paid more than 30 days late?",
      options: [
        { t: "Customer's average days to pay in the last year" },
        { t: "Invoice amount" },
        { t: "Payment terms" },
        { t: "Sent to collections agency", right: true },
      ],
      why: "Invoices go to collections because they're already badly late. The flag is set after the outcome, so it can't be known when the invoice is issued.",
      lesson: "after-the-fact",
    },
    {
      id: "last-login",
      source: "Upgrade model · predicts on the 1st of each month",
      situation: "Will a free user upgrade to paid this month?",
      facts: ["The features were pulled from today's user table."],
      options: [
        { t: "Plan type, from today's user table", right: true },
        { t: "Logins in the previous month" },
        { t: "Projects created before the 1st" },
      ],
      why: "Today's plan type says \"paid\" for everyone who upgraded, including in the month being predicted. It's the answer, read from the present. Take the plan as it was on the 1st (which is \"free\" for everyone here).",
      lesson: "future-window",
    },
  ],
};

export default GAME;
