// Feature or Leak: a model is about to be trained, and the draft feature
// list includes every column. For each one, keep it or leave it out. A
// column is left out when it's only known after the outcome (a leak), is
// the outcome in disguise, identifies rows without meaning anything, or
// shouldn't decide anything about people. Made-up companies and data.

export const CHOICES = ["Use it", "Leave it out"];
export const USE = 0;
export const DROP = 1;

export const FEATURE_LESSONS = {
  "fl-after": {
    game: "feature-or-leak",
    title: "Known only after the outcome",
    summary:
      "A column filled in after the thing you're predicting happened (a refund date, a collections flag, a final grade) makes the model look brilliant in testing and useless in real use, where that column is still empty.",
    defend: "For every feature, ask: at the moment the model makes its prediction, would this value already be there?",
  },
  "fl-proxy": {
    game: "feature-or-leak",
    title: "The answer in disguise",
    summary:
      "Some columns are the outcome under another name: a 'churn reason', an 'account closed' status, a 'days overdue' when predicting late payment. They leak the answer even when they look harmless.",
    defend: "Read each column's definition, not just its name, and drop anything computed from the outcome.",
  },
  "fl-id": {
    game: "feature-or-leak",
    title: "Ids aren't features",
    summary:
      "Customer numbers, row ids and timestamps of data loading carry no meaning, but a model can still memorise them and look good on data it has seen.",
    defend: "Leave out ids and system fields; keep them only to join tables.",
  },
  "fl-fair": {
    game: "feature-or-leak",
    title: "Some columns shouldn't decide",
    summary:
      "Race, religion and similar attributes shouldn't drive decisions about people, and can be illegal to use. Close stand-ins like a name or a photo carry the same risk.",
    defend: "Leave protected attributes and their close proxies out of the model, and keep them only to check the model is fair.",
  },
  "fl-keep": {
    game: "feature-or-leak",
    title: "Keep the honest signals",
    summary:
      "A feature known before the prediction, with a plausible link to the outcome, is exactly what a model needs. Dropping good features out of caution just makes a weaker model.",
    defend: "Keep features that are available at prediction time and make sense; check them with the business.",
  },
};

const f = (name, desc, keep, lesson, why) => ({ name, desc, right: keep ? USE : DROP, lesson, why });

export const SCENARIOS = [
  {
    id: "churn",
    model: "Predict which subscribers will cancel next month",
    when: "Runs on the 1st of each month for every active subscriber.",
    features: [
      f("tenure_months", "Months since they subscribed", true, "fl-keep", "Known on the 1st and strongly linked to churn: new subscribers cancel more often."),
      f("cancel_reason", "Reason picked on the cancellation form", false, "fl-after", "Only filled in when someone cancels, so it exists only for the answer you're trying to predict."),
      f("support_calls_90d", "Support calls in the last 90 days", true, "fl-keep", "Known in advance, and frustrated customers call more."),
      f("subscriber_id", "Account number", false, "fl-id", "A number with no meaning: the model can only memorise it."),
      f("price_rise_notice", "Sent a price-rise letter last month", true, "fl-keep", "Sent before the prediction, and a plausible reason to leave."),
    ],
    lesson: "fl-after",
  },
  {
    id: "late-payment",
    model: "Predict which invoices will be paid late",
    when: "Runs the day an invoice is issued.",
    features: [
      f("customer_late_last_year", "Share of the customer's invoices paid late last year", true, "fl-keep", "Past behaviour, known on issue day: the best predictor there is."),
      f("days_overdue", "Days past the due date at month end", false, "fl-proxy", "This is the outcome itself, measured later. On issue day it's always 0."),
      f("collections_flag", "Sent to the collections team", false, "fl-after", "Set only after an invoice is already late."),
      f("invoice_amount", "Invoice amount in RM", true, "fl-keep", "Known on issue day; large invoices are often paid more slowly."),
      f("loaded_at", "When the row was loaded into the warehouse", false, "fl-id", "A system timestamp: late invoices get updated and reloaded, so it secretly encodes the outcome too."),
    ],
    lesson: "fl-proxy",
  },
  {
    id: "loan",
    model: "Score personal loan applications for default risk",
    when: "Runs when an application is submitted.",
    features: [
      f("monthly_income", "Declared and verified monthly income", true, "fl-keep", "Known at application and central to whether repayments are affordable."),
      f("race", "Applicant's race from the IC", false, "fl-fair", "Must not drive a lending decision; keep it aside only to test the model for unfair outcomes."),
      f("existing_debt", "Other loan repayments per month", true, "fl-keep", "Known at application from the credit report; more debt means more risk."),
      f("written_off", "Loan written off as bad debt", false, "fl-proxy", "That's the default you're predicting, recorded months or years later."),
      f("first_name", "Applicant's first name", false, "fl-fair", "Names often reveal race and religion, so they're a stand-in for attributes that shouldn't decide."),
    ],
    lesson: "fl-fair",
  },
  {
    id: "delivery",
    model: "Predict which deliveries will arrive late",
    when: "Runs when the order is packed.",
    features: [
      f("distance_km", "Distance from warehouse to address", true, "fl-keep", "Known at packing and an obvious driver of delay."),
      f("courier", "Courier assigned at packing", true, "fl-keep", "Chosen before dispatch, and couriers differ in reliability."),
      f("delivered_at", "Delivery time scanned by the driver", false, "fl-after", "Recorded at delivery, after the prediction. With it, 'late' is just arithmetic."),
      f("complaint_logged", "Customer logged a complaint about the delivery", false, "fl-after", "Complaints follow late deliveries; it's a consequence, not a cause."),
      f("order_row_id", "Database row number", false, "fl-id", "Row numbers grow over time, so the model may learn 'recent orders' instead of anything real."),
    ],
    lesson: "fl-after",
  },
  {
    id: "hiring",
    model: "Rank job applicants for interview",
    when: "Runs when an application is received.",
    features: [
      f("years_experience", "Years in similar roles", true, "fl-keep", "Known at application and relevant to the job."),
      f("skills_test_score", "Score in the online skills test", true, "fl-keep", "Taken as part of the application, and directly about the work."),
      f("photo", "Photo attached to the CV", false, "fl-fair", "A photo reveals age, gender and race; it must not drive who gets an interview."),
      f("religion", "Religion from the application form", false, "fl-fair", "A protected attribute with no place in a hiring decision."),
      f("hired", "Was later hired", false, "fl-proxy", "That's what the model is trying to predict, known weeks later."),
    ],
    lesson: "fl-fair",
  },
  {
    id: "fraud",
    model: "Flag card payments likely to be fraud",
    when: "Runs while the payment is being authorised, in under a second.",
    features: [
      f("amount_vs_usual", "Amount compared with the cardholder's usual spend", true, "fl-keep", "Available instantly, and unusual amounts are a classic fraud sign."),
      f("chargeback", "Cardholder disputed the payment", false, "fl-after", "Chargebacks arrive weeks later; they're the label, not a feature."),
      f("new_device", "First payment from this phone or browser", true, "fl-keep", "Known at the moment of payment and a strong signal."),
      f("card_blocked_later", "Card was blocked within 30 days", false, "fl-after", "Cards get blocked because of the fraud you're predicting."),
      f("merchant_country", "Country of the shop", true, "fl-keep", "Known at authorisation; payments abroad are riskier for some cardholders."),
    ],
    lesson: "fl-after",
  },
  {
    id: "exam",
    model: "Predict which students will fail the final exam, to offer extra classes",
    when: "Runs at the end of the first term.",
    features: [
      f("term1_attendance", "Attendance in term 1", true, "fl-keep", "Known at the end of term 1, and absent students fall behind."),
      f("term1_test", "Score in the term 1 test", true, "fl-keep", "Known in time, and the clearest early warning."),
      f("final_grade", "Final exam grade", false, "fl-proxy", "This is the outcome itself."),
      f("resit_booked", "Booked a resit", false, "fl-after", "Students book resits after failing, so it's only known later."),
      f("student_number", "Student number", false, "fl-id", "An id carries no meaning."),
    ],
    lesson: "fl-proxy",
  },
  {
    id: "machine",
    model: "Predict which machines will break down next week",
    when: "Runs every Monday.",
    features: [
      f("vibration_trend", "Change in vibration over the last 7 days", true, "fl-keep", "Measured before Monday, and rising vibration often comes before a failure."),
      f("hours_since_service", "Running hours since the last service", true, "fl-keep", "Known on Monday; longer since service means more wear."),
      f("repair_ticket", "Repair ticket opened", false, "fl-after", "Tickets are opened when a machine breaks: the outcome itself."),
      f("downtime_hours", "Hours stopped this week", false, "fl-proxy", "Downtime this week is the breakdown, measured."),
      f("machine_age", "Years since installation", true, "fl-keep", "Known, and older machines fail more often."),
    ],
    lesson: "fl-keep",
  },
];
