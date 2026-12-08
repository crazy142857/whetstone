// Data quality: read a column profile (counts, distinct values, min, max,
// top values) and spot the problem before anyone builds on the column.

const GAME = {
  slug: "profile-it",
  name: "Profile It",
  pillar: "quality",
  blurb:
    "Before you use a column, profile it: how many blanks, how many distinct values, the smallest, the largest, the most common. Each profile hides one problem, or none. Find it in seconds.",
  intro:
    "A column profile is the quickest health check there is: a few numbers per column that reveal placeholders, wrong types, impossible values and broken ids long before they reach a report. Each round is a profile from a new dataset. Read it like an analyst who's seen a few too many bad files.",
  how: [
    "Each round: a profile of one or two columns and what they should hold.",
    "Pick the problem the profile shows, or say the column looks fine.",
    "100 points for the right call. The reveal points at the giveaway number.",
  ],
  question: "What does the profile tell you?",
  noneLabel: "It looks fine: use it",
  lessons: {
    "profile-placeholder": {
      title: "The most common value is a placeholder",
      summary:
        "When 1 Jan 1900, 0, 'N/A' or 99999 is the top value of a column, it's standing in for 'unknown'. Treated as real, it drags averages and ages into nonsense.",
      defend: "Look at the top values of every column, convert placeholders to NULL, and report how many there were.",
    },
    "profile-key": {
      title: "An id that isn't unique",
      summary:
        "A column meant to identify each row once has fewer distinct values than rows. Any join on it will multiply rows.",
      defend: "For every key, check distinct count equals row count, and find the repeats before joining.",
    },
    "profile-type": {
      title: "Numbers stored as text",
      summary:
        "When a numeric column is text, its 'max' is the alphabetically last value, sums fail or skip rows, and '1,200' and '1200' are different values.",
      defend: "Check each column's type matches its meaning, and convert with a check that counts what failed to convert.",
    },
    "profile-range": {
      title: "A minimum or maximum that can't be right",
      summary:
        "The min and max are where impossible values show up first: a negative price, a 2096 order date, a 400% discount.",
      defend: "Write down the possible range for each column, and compare the profile's min and max with it.",
    },
    "profile-cardinality": {
      title: "Too many (or too few) distinct values",
      summary:
        "A 'country' column with 412 distinct values means spelling variants; a 'status' with 1 value means the field never got filled. Distinct counts tell you whether a category column is usable.",
      defend: "Compare distinct counts with how many values there should be, and look at the rare ones.",
    },
    "profile-fine": {
      title: "Unusual can be fine",
      summary:
        "Some profiles look odd and are right: a column that's mostly empty because it's optional, or a skewed amount column with a few big values.",
      defend: "Before 'fixing' a column, check what it's supposed to hold. Optional fields are meant to be blank.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "birth-1900",
      source: "Customer table, 2.1 million rows",
      situation: "You're about to compute customers' average age.",
      table: {
        columns: ["column", "blanks", "distinct", "min", "max", "top value (rows)"],
        rows: [["date_of_birth", "0", "24,310", "1900-01-01", "2008-12-30", "1900-01-01 (412,000)"]],
      },
      options: [
        { t: "Customers are older than expected" },
        { t: "1900-01-01 is a placeholder for 'unknown' on about a fifth of rows", right: true },
        { t: "The column looks fine: no blanks" },
      ],
      why: "No real date is that common: 412,000 of 2.1 million rows (about 20%) share 1 Jan 1900. It's the default the old system filled in. Treated as real, it adds 126-year-olds to the average. 'No blanks' is a warning here, not a comfort.",
      lesson: "profile-placeholder",
    },
    {
      id: "order-id",
      source: "Orders extract, 480,000 rows",
      situation: "order_id is meant to be one per order. You plan to join it to shipments.",
      table: {
        columns: ["column", "blanks", "distinct", "top value (rows)"],
        rows: [["order_id", "0", "463,200", "SO-118734 (3)"]],
      },
      options: [
        { t: "Some order ids repeat: 16,800 extra rows", right: true },
        { t: "Some orders are missing" },
        { t: "It looks fine: no blanks" },
      ],
      why: "480,000 rows but 463,200 distinct ids: 16,800 rows repeat an id (one order appears three times). A join to shipments would multiply those orders. Find out why before joining: duplicates, or a line-level extract.",
      lesson: "profile-key",
    },
    {
      id: "amount-text",
      source: "Invoice file from a new supplier",
      situation: "You'll total invoice amounts by month.",
      table: {
        columns: ["column", "type", "min", "max", "top values"],
        rows: [["amount", "text", "1,050.00", "99.90", "\"1,200.00\", \"1200.00\", \"85.00\""]],
      },
      options: [
        { t: "Amounts range from RM1,050 down to RM99.90" },
        { t: "The supplier invoices too little" },
        { t: "Amounts are stored as text: the min and max are alphabetical, and '1,200.00' and '1200.00' count as different values", right: true },
      ],
      why: "A max of 99.90 below a min of 1,050.00 only happens when values are sorted as text ('9' comes after '1'). Convert to numbers (removing the commas) before totalling, and count any that fail to convert.",
      lesson: "profile-type",
    },
    {
      id: "future-dates",
      source: "Web orders table",
      situation: "Today is 8 December 2026.",
      table: {
        columns: ["column", "blanks", "min", "max"],
        rows: [["order_date", "0", "2019-03-02", "2096-11-07"]],
      },
      options: [
        { t: "Orders go back to 2019" },
        { t: "Some order dates are in the far future: a bad date format or typo", right: true },
        { t: "It looks fine: no blanks" },
      ],
      why: "An order in 2096 is impossible. Usually it's '96' read as 2096, or a day and year swapped. Find how many rows are after today and where they came from.",
      lesson: "profile-range",
    },
    {
      id: "country-spellings",
      source: "Lead form submissions",
      situation: "Marketing wants leads by country. The form only offers 9 countries in a dropdown... except on the old form, which had a free-text box.",
      table: {
        columns: ["column", "blanks", "distinct", "top values"],
        rows: [["country", "120", "214", "Malaysia, MY, malaysia, M'sia, Singapore, SG"]],
      },
      options: [
        { t: "Leads come from 214 countries" },
        { t: "Free text has created spelling variants: map them to the 9 real countries before counting", right: true },
        { t: "120 blanks make the column unusable" },
      ],
      why: "9 possible countries, 214 distinct values: Malaysia alone appears as 'Malaysia', 'MY', 'malaysia' and 'M'sia'. Counting by the raw value would split Malaysia's leads four ways. Map the variants, then count.",
      lesson: "profile-cardinality",
    },
    {
      id: "optional-field",
      source: "Customer table, 2.1 million rows",
      situation: "middle_name is optional on the sign-up form.",
      table: {
        columns: ["column", "blanks", "distinct", "top value (rows)"],
        rows: [["middle_name", "1,680,000", "8,900", "(blank) (1,680,000)"]],
      },
      options: [
        { t: "80% blanks: the column is broken" },
        { t: "A placeholder is hiding unknown names" },
        { t: "Middle names are being merged" },
      ],
      why: "Most people leave an optional middle-name box empty, so 80% blank is expected. Nothing to fix; just don't require it in a report.",
      lesson: "profile-fine",
    },
    {
      id: "status-one",
      source: "Support tickets, 95,000 rows",
      situation: "You're asked how many tickets are still open.",
      table: {
        columns: ["column", "blanks", "distinct", "top value (rows)"],
        rows: [["status", "0", "1", "NEW (95,000)"]],
      },
      options: [
        { t: "Every ticket is new: the support team is overwhelmed" },
        { t: "The status field never gets updated: it can't answer the question", right: true },
        { t: "It looks fine: no blanks" },
      ],
      why: "One distinct value across 95,000 tickets, some of them years old: status is set to NEW on creation and never changed. Find where the real status lives (perhaps a 'closed_at' date) before counting open tickets.",
      lesson: "profile-cardinality",
    },
    {
      id: "negative-price",
      source: "Product catalogue",
      situation: "You'll compute the average shelf price.",
      table: {
        columns: ["column", "blanks", "min", "max", "rows below 0"],
        rows: [["unit_price", "0", "-49.90", "3,299.00", "37"]],
      },
      options: [
        { t: "37 products have a negative price: find out why before averaging", right: true },
        { t: "Some products are very expensive" },
        { t: "It looks fine" },
      ],
      why: "A shelf price can't be negative. 37 rows below zero are probably returns or credit notes mixed into the catalogue, or a sign error. Exclude or fix them before the average.",
      lesson: "profile-range",
    },
    {
      id: "zero-income",
      source: "Loan applications",
      situation: "Monthly income is used in the affordability model.",
      table: {
        columns: ["column", "blanks", "min", "median", "top value (rows)"],
        rows: [["monthly_income", "0", "0", "4,800", "0 (18,500 of 92,000)"]],
      },
      options: [
        { t: "A fifth of applicants have no income" },
        { t: "0 is probably standing in for 'not given': treat it as missing, not as RM0", right: true },
        { t: "It looks fine: no blanks" },
      ],
      why: "18,500 of 92,000 applicants (20%) at exactly RM0, with a median of RM4,800 and no blanks at all: the form forced a number and 0 was the default. Treating it as real income would mark a fifth of applicants as unable to pay.",
      lesson: "profile-placeholder",
    },
    {
      id: "skewed-amounts",
      source: "Business payments, 60,000 rows",
      situation: "You'll report total and median payment size.",
      table: {
        columns: ["column", "blanks", "min", "median", "max"],
        rows: [["amount", "0", "1.50", "320.00", "1,840,000.00"]],
      },
      options: [
        { t: "The max is an error: remove it" },
        { t: "Amounts are stored as text" },
        { t: "A placeholder value" },
      ],
      why: "Business payments are naturally skewed: most are small and a few, like a property deposit or a fleet purchase, are huge. Check the big ones are real, but a max of RM1.84m isn't wrong by itself, and the median already shows the typical size.",
      lesson: "profile-fine",
    },
    {
      id: "staff-id",
      source: "HR and payroll merge",
      situation: "You'll join payroll to HR on staff_id. HR has 1,240 staff.",
      table: {
        columns: ["table", "rows", "distinct staff_id", "blanks"],
        rows: [
          ["HR", "1,240", "1,240", "0"],
          ["Payroll (one month)", "1,310", "1,212", "0"],
        ],
      },
      options: [
        { t: "Both tables look fine" },
        { t: "Payroll has staff not in HR" },
        { t: "Payroll repeats some staff_ids (98 extra rows): check for split payments or duplicates before joining", right: true },
      ],
      why: "Payroll has 1,310 rows but only 1,212 distinct ids, so 98 rows repeat an id. That might be real (a bonus paid separately) or a duplicate. Either way, joining as-is would double those people's HR details. (Payroll also covers 28 fewer staff than HR: worth a look too.)",
      lesson: "profile-key",
    },
  ],
};

export default GAME;
