// Fix the Rule: a table that's about to be loaded, and a few checks you can
// switch on and tune. Turn on the checks that catch every bad row without
// flagging good ones. Each rule's options[0] is "Off"; `right` lists the
// options that fit. Made-up companies and data.

export const RULE_LESSONS = {
  "rule-catch": {
    game: "fix-the-rule",
    title: "A check must catch the real problem",
    summary:
      "Checks that only test that a value is present let wrong values through. Negative quantities, impossible dates and duplicate ids need checks written for them.",
    defend: "For each column, write down what a wrong value looks like, and make sure some check would catch it.",
  },
  "rule-too-strict": {
    game: "fix-the-rule",
    title: "Too strict is a problem too",
    summary:
      "A check that flags good rows (a valid overseas phone number, a genuine large order) gets ignored or switched off, and then catches nothing.",
    defend: "Test a new check on real data and look at what it flags before switching it on; loosen it until only real problems trip it.",
  },
  "rule-business": {
    game: "fix-the-rule",
    title: "Use the business's own limits",
    summary:
      "The right range comes from the business: the largest order ever placed, the shortest possible delivery, the list of real branches. A number picked out of the air is either too tight or too loose.",
    defend: "Ask the people who run the process what's possible, and set limits from that.",
  },
  "rule-relationships": {
    game: "fix-the-rule",
    title: "Check columns against each other",
    summary:
      "Some rows are only wrong in combination: a ship date before the order date, an end before a start. Single-column checks never see them.",
    defend: "Add cross-column checks for dates and totals that must be in order or add up.",
  },
};

const OFF = { t: "Off" };

export const SCENARIOS = [
  {
    id: "orders",
    who: "Online orders, nightly load",
    task: "Tonight's orders. Quantities are whole units; nobody has ever ordered more than 50 of one item.",
    columns: ["order_id", "item", "qty", "unit_price"],
    rows: [
      { c: ["A-1001", "Roller blind", "2", "189.00"] },
      { c: ["A-1002", "Curtain track", "-1", "45.00"], bad: true, why: "A negative quantity isn't an order; it's probably a return keyed in the wrong place." },
      { c: ["A-1003", "Venetian blind", "1", "260.00"] },
      { c: ["A-1004", "Roller blind", "40", "189.00"], why: "40 blinds for an office fit-out is large but real." },
      { c: ["A-1005", "Blackout lining", "999", "35.00"], bad: true, why: "999 is a placeholder typed to get past the form." },
      { c: ["A-1006", "Motor kit", "3", "410.00"] },
    ],
    rules: [
      { label: "qty", options: [OFF, { t: "is filled in", spec: { col: "qty", op: "notBlank" } }, { t: "is 1 or more", spec: { col: "qty", op: "min", v: 1 } }], right: [2], lesson: "rule-catch" },
      { label: "qty upper limit", options: [OFF, { t: "at most 10", spec: { col: "qty", op: "max", v: 10 } }, { t: "at most 50", spec: { col: "qty", op: "max", v: 50 } }], right: [2], lesson: "rule-business" },
    ],
    lesson: "rule-business",
  },
  {
    id: "phones",
    who: "CRM contacts",
    task: "New customer contacts. Customers are in Malaysia and Singapore. Phone numbers are stored with their country code, digits only.",
    columns: ["name", "phone", "country"],
    rows: [
      { c: ["Aina R.", "60123456789", "MY"] },
      { c: ["Ben T.", "6591234567", "SG"], why: "Singapore numbers are shorter: 65 plus 8 digits." },
      { c: ["Chloe W.", "0000000000", "MY"], bad: true, why: "All zeros is a placeholder, not a number." },
      { c: ["Dev K.", "60198765432", "MY"] },
      { c: ["Ezra L.", "", "MY"], bad: true, why: "A contact with no phone can't be reached." },
      { c: ["Farah N.", "601112345678", "MY"], why: "Some Malaysian mobile numbers (011) have one digit more." },
    ],
    rules: [
      { label: "phone", options: [OFF, { t: "is filled in", spec: { col: "phone", op: "notBlank" } }, { t: "is 60 + 9 digits", spec: { col: "phone", op: "pattern", v: "60\\d{9}" } }, { t: "starts 60 or 65, 10 to 12 digits", spec: { col: "phone", op: "pattern", v: "(60|65)\\d{8,10}" } }], right: [3], lesson: "rule-too-strict" },
    ],
    lesson: "rule-too-strict",
  },
  {
    id: "shipments",
    who: "Warehouse shipments",
    task: "Yesterday's shipments. Every shipment needs a unique id, and nothing ships before it's ordered.",
    columns: ["shipment_id", "ordered", "shipped"],
    rows: [
      { c: ["S-501", "2026-12-01", "2026-12-03"] },
      { c: ["S-502", "2026-12-02", "2026-11-28"], bad: true, why: "Shipped four days before it was ordered: a date keyed wrongly." },
      { c: ["S-503", "2026-12-02", "2026-12-02"], why: "Same-day shipping is fine." },
      { c: ["S-504", "2026-12-03", "2026-12-05"], why: "The first S-504 is the real shipment: keep it." },
      { c: ["S-504", "2026-12-03", "2026-12-05"], bad: true, why: "S-504 again: loading this copy would double the shipment." },
      { c: ["S-505", "2026-12-04", "2026-12-06"] },
    ],
    rules: [
      { label: "shipment_id", options: [OFF, { t: "is filled in", spec: { col: "shipment_id", op: "notBlank" } }, { t: "is unique", spec: { col: "shipment_id", op: "unique" } }], right: [2], lesson: "rule-catch" },
      { label: "shipped", options: [OFF, { t: "is filled in", spec: { col: "shipped", op: "notBlank" } }, { t: "is on or after ordered", spec: { col: "shipped", op: "notBefore", v: "ordered" } }], right: [2], lesson: "rule-relationships" },
    ],
    lesson: "rule-relationships",
  },
  {
    id: "branches",
    who: "Sales by branch",
    task: "Daily sales from the tills. The company has four branches: KL, PJ, PG and JB.",
    columns: ["branch", "date", "sales_rm"],
    rows: [
      { c: ["KL", "2026-12-08", "12,400"] },
      { c: ["PJ", "2026-12-08", "8,900"] },
      { c: ["TEST", "2026-12-08", "1"], bad: true, why: "A test till that should never reach the reports." },
      { c: ["PG", "2026-12-08", "7,300"] },
      { c: ["JB", "2026-12-08", "0"], why: "JB was closed for a public holiday: zero is real." },
      { c: ["Kl", "2026-12-08", "350"], bad: true, why: "'Kl' isn't a branch code; the till's setup has a typo." },
    ],
    rules: [
      { label: "branch", options: [OFF, { t: "is filled in", spec: { col: "branch", op: "notBlank" } }, { t: "is KL, PJ, PG or JB", spec: { col: "branch", op: "oneOf", v: ["KL", "PJ", "PG", "JB"] } }], right: [2], lesson: "rule-business" },
      { label: "sales_rm", options: [OFF, { t: "is more than 0", spec: { col: "sales_rm", op: "min", v: 0.01 } }, { t: "is 0 or more", spec: { col: "sales_rm", op: "min", v: 0 } }], right: [0, 2], lesson: "rule-too-strict" },
    ],
    lesson: "rule-too-strict",
  },
  {
    id: "staff-ages",
    who: "HR records",
    task: "New starters from the HR form. Staff must be at least 18; the oldest employee ever was 71.",
    columns: ["staff_id", "age", "start_date"],
    rows: [
      { c: ["E-210", "24", "2026-12-01"] },
      { c: ["E-211", "17", "2026-12-01"], bad: true, why: "Under 18: either the age is wrong or HR needs to know." },
      { c: ["E-212", "63", "2026-12-01"] },
      { c: ["E-213", "240", "2026-12-08"], bad: true, why: "240 is a typo for 24." },
      { c: ["E-214", "19", "2026-12-08"] },
      { c: ["E-215", "", "2026-12-08"], bad: true, why: "Age missing." },
    ],
    rules: [
      { label: "age lower limit", options: [OFF, { t: "at least 16", spec: { col: "age", op: "min", v: 16 } }, { t: "at least 18", spec: { col: "age", op: "min", v: 18 } }, { t: "at least 21", spec: { col: "age", op: "min", v: 21 } }], right: [2], lesson: "rule-business" },
      { label: "age upper limit", options: [OFF, { t: "at most 60", spec: { col: "age", op: "max", v: 60 } }, { t: "at most 80", spec: { col: "age", op: "max", v: 80 } }], right: [2], lesson: "rule-too-strict" },
    ],
    lesson: "rule-catch",
  },
  {
    id: "bookings",
    who: "Meeting room bookings",
    task: "Room bookings exported from the calendar. A booking ends after it starts; ids are unique.",
    columns: ["booking", "room", "starts", "ends"],
    rows: [
      { c: ["B-1", "Orchid", "2026-12-09 09:00", "2026-12-09 10:00"] },
      { c: ["B-2", "Lotus", "2026-12-09 14:00", "2026-12-09 13:00"], bad: true, why: "Ends an hour before it starts: AM and PM mixed up." },
      { c: ["B-3", "Orchid", "2026-12-09 10:00", "2026-12-09 11:30"] },
      { c: ["B-4", "Hibiscus", "2026-12-09 09:00", "2026-12-09 17:00"], why: "An all-day workshop is fine." },
      { c: ["B-5", "Lotus", "2026-12-10 08:00", "2026-12-09 09:00"], bad: true, why: "Ends the day before it starts." },
      { c: ["B-6", "Orchid", "2026-12-10 15:00", "2026-12-10 15:30"] },
    ],
    rules: [
      { label: "booking", options: [OFF, { t: "is unique", spec: { col: "booking", op: "unique" } }], right: [0, 1], lesson: "rule-catch" },
      { label: "ends", options: [OFF, { t: "is filled in", spec: { col: "ends", op: "notBlank" } }, { t: "is after starts", spec: { col: "ends", op: "notBefore", v: "starts" } }], right: [2], lesson: "rule-relationships" },
    ],
    lesson: "rule-relationships",
  },
  {
    id: "invoices",
    who: "Supplier invoices",
    task: "Invoices for payment. Invoice numbers look like INV- and 5 digits. The largest invoice last year was RM 180,000.",
    columns: ["invoice", "supplier", "amount_rm"],
    rows: [
      { c: ["INV-20311", "Kain Sdn Bhd", "4,200.00"] },
      { c: ["INV-20312", "Rel Teknik", "150,000.00"], why: "A large machine order: rare but genuine." },
      { c: ["INV-2031", "Kain Sdn Bhd", "4,200.00"], bad: true, why: "A short number: likely the same invoice keyed again with a digit missing." },
      { c: ["INV-20313", "Tekstil Utama", "-300.00"], bad: true, why: "A negative invoice is a credit note in the wrong place." },
      { c: ["INV-20314", "Rel Teknik", "12,850.00"] },
      { c: ["INV-20315", "Tekstil Utama", "1,850,000.00"], bad: true, why: "Ten times larger than any invoice ever; likely RM 185,000.00 with a slipped decimal." },
    ],
    rules: [
      { label: "invoice", options: [OFF, { t: "is filled in", spec: { col: "invoice", op: "notBlank" } }, { t: "is INV- and 5 digits", spec: { col: "invoice", op: "pattern", v: "INV-\\d{5}" } }], right: [2], lesson: "rule-catch" },
      { label: "amount_rm", options: [OFF, { t: "0 to 50,000", spec: { col: "amount_rm", op: "max", v: 50000 } }, { t: "0 to 200,000", spec: { col: "amount_rm", op: "max", v: 200000 } }], right: [2], lesson: "rule-business" },
      { label: "amount_rm is positive", options: [OFF, { t: "more than 0", spec: { col: "amount_rm", op: "min", v: 0.01 } }], right: [1], lesson: "rule-catch" },
    ],
    lesson: "rule-business",
  },
  {
    id: "emails",
    who: "Newsletter sign-ups",
    task: "Sign-ups from the website form, before they're added to the mailing list.",
    columns: ["email", "signed_up"],
    rows: [
      { c: ["aina@example.com", "2026-12-08"] },
      { c: ["ben.tan@example.com.my", "2026-12-08"], why: "A .com.my address is valid." },
      { c: ["chloe@", "2026-12-08"], bad: true, why: "No domain: the form let a half-typed address through." },
      { c: ["dev+news@example.sg", "2026-12-08"], why: "Plus-addressing is valid." },
      { c: ["test test@example.com", "2026-12-08"], bad: true, why: "A space isn't allowed in an address." },
      { c: ["aina@example.com", "2026-12-09"], bad: true, why: "Aina signed up twice; she should get one newsletter." },
    ],
    rules: [
      { label: "email format", options: [OFF, { t: "contains @", spec: { col: "email", op: "pattern", v: ".*@.*" } }, { t: "name@domain.tld, no spaces", spec: { col: "email", op: "pattern", v: "[^@\\s]+@[^@\\s]+\\.[^@\\s]+" } }, { t: "letters only before @, .com only", spec: { col: "email", op: "pattern", v: "[a-z]+@[a-z]+\\.com" } }], right: [2], lesson: "rule-too-strict" },
      { label: "email is unique", options: [OFF, { t: "unique", spec: { col: "email", op: "unique" } }], right: [1], lesson: "rule-catch" },
    ],
    lesson: "rule-too-strict",
  },
];
