// Bad Rows: a small table from work, about to be used for a report. The
// player taps every row that shouldn't be trusted as it stands. Rows with
// `bad` (a lesson id) are wrong, and `why` says what gives them away.
// `lesson` is the round's main lesson; tables with no bad row are clean
// (lesson "row-clean": unusual values that are real). `math` lets the unit
// tests recompute a column: { a, b, total, op } means row[a] op row[b]
// should equal row[total], and only `row-math` rows may break it. A
// duplicate names the row it copies (`dupOf`): flagging either one counts.
// Made-up names and companies throughout.

export const ROW_LESSONS = {
  "row-impossible": {
    game: "bad-rows",
    title: "Values that can't be true",
    summary:
      "Some values are impossible whatever happened: an age of 212, a negative quantity on a sale, a 140% discount, a sensor reading below absolute zero. They are bugs or typos, never surprises.",
    defend: "Write down the possible range of each column (age 0 to 120, quantity at least 1) and check every load against it.",
  },
  "row-duplicate": {
    game: "bad-rows",
    title: "The same thing counted twice",
    summary:
      "A retried upload or a double click can store the same order, payment or reading twice. The copy looks perfectly normal on its own; only the matching id or timestamp gives it away.",
    defend: "Check that the id that should be unique really is, and look for rows that match on everything but a load time.",
  },
  "row-units": {
    game: "bad-rows",
    title: "A different unit in the same column",
    summary:
      "One branch types kilograms and another grams, one system sends ringgit and another sen. The value is right in its own unit and wildly wrong in the column's.",
    defend: "Compare each value with what's typical for that item or source. A value about 10, 100 or 1,000 times off is usually a unit.",
  },
  "row-test": {
    game: "bad-rows",
    title: "Test and dummy records",
    summary:
      "Rows created to test a system (test emails, 'ZZ TEST' customers, RM0.01 orders) end up in production data and quietly inflate counts.",
    defend: "Keep a list of known test accounts and patterns, and filter them out where the data is loaded, not in each report.",
  },
  "row-math": {
    game: "bad-rows",
    title: "Parts that don't add up",
    summary:
      "When a row holds both the parts and the total (quantity x price = amount, start + duration = end), a row where they disagree has a wrong value somewhere, even if each value looks reasonable.",
    defend: "Recompute derived columns from their parts and flag any row where they differ by more than rounding.",
  },
  "row-sequence": {
    game: "bad-rows",
    title: "Things in an impossible order",
    summary:
      "A parcel delivered before it was ordered, a refund dated next year, an employee who left before joining: each date is valid alone, but the order is impossible.",
    defend: "Check dates against each other (ordered before shipped before delivered) and against today.",
  },
  "row-clean": {
    game: "bad-rows",
    title: "Unusual isn't wrong",
    summary:
      "A huge order, a zero-sale day at a closed branch, a refund bigger than usual: rare values can be real. Deleting them as errors throws away the most interesting rows.",
    defend: "Before removing an odd value, check it can't be real: confirm with the source or the people involved.",
    fair: true,
  },
};

export const SCENARIOS = [
  {
    id: "staff-ages",
    source: "HR export for the benefits review",
    columns: ["staff id", "name", "age", "joined"],
    rows: [
      { c: ["E1041", "Aisyah Rahim", "34", "2019"] },
      { c: ["E1042", "Daniel Ong", "212", "2021"], bad: "row-impossible", why: "Nobody is 212. Probably 21 or 22 with a slipped key; check the date of birth." },
      { c: ["E1043", "Priya Nair", "58", "1998"] },
      { c: ["E1044", "Marcus Tan", "19", "2025"] },
      { c: ["E1045", "Liew Mei Ling", "-3", "2017"], bad: "row-impossible", why: "A negative age is impossible: a calculation from a missing or future birth date." },
      { c: ["E1046", "Hafiz Osman", "66", "2003"] },
    ],
    lesson: "row-impossible",
  },
  {
    id: "order-lines",
    source: "Order lines for the monthly sales report",
    columns: ["order", "qty", "unit price", "amount"],
    math: { a: 1, b: 2, total: 3, op: "*" },
    rows: [
      { c: ["SO-5101", "4", "12.50", "50.00"] },
      { c: ["SO-5102", "10", "8.00", "80.00"] },
      { c: ["SO-5103", "3", "45.00", "153.00"], bad: "row-math", why: "3 x 45.00 = 135.00, not 153.00: two digits swapped in the amount or a price changed after the fact." },
      { c: ["SO-5104", "1", "299.00", "299.00"] },
      { c: ["SO-5105", "6", "7.25", "43.50"] },
      { c: ["SO-5106", "2", "18.90", "37.80"] },
    ],
    lesson: "row-math",
  },
  {
    id: "payments-twice",
    source: "Card payments for reconciliation",
    columns: ["payment id", "customer", "amount (RM)", "time"],
    rows: [
      { c: ["PAY-88120", "Kedai Sinar", "1,250.00", "09:14:02"] },
      { c: ["PAY-88121", "Mewah Florist", "86.40", "09:20:45"] },
      { c: ["PAY-88122", "Tan & Sons", "3,900.00", "09:31:10"] },
      { c: ["PAY-88122", "Tan & Sons", "3,900.00", "09:31:10"], dupOf: 2, bad: "row-duplicate", why: "Same payment id, amount and second as the row above: one payment stored twice. Totals would be RM3,900 too high." },
      { c: ["PAY-88123", "Kedai Sinar", "1,250.00", "11:02:37"] },
      { c: ["PAY-88124", "Bayu Cafe", "54.00", "11:15:09"] },
    ],
    lesson: "row-duplicate",
  },
  {
    id: "repeat-customer",
    source: "Card payments, another day",
    columns: ["payment id", "customer", "amount (RM)", "time"],
    rows: [
      { c: ["PAY-90310", "Bayu Cafe", "54.00", "08:02:11"] },
      { c: ["PAY-90311", "Bayu Cafe", "54.00", "12:40:56"] },
      { c: ["PAY-90312", "Kedai Sinar", "1,250.00", "13:05:20"] },
      { c: ["PAY-90313", "Mewah Florist", "86.40", "15:44:03"] },
      { c: ["PAY-90314", "Tan & Sons", "48,000.00", "16:30:00"] },
      { c: ["PAY-90315", "Bayu Cafe", "54.00", "17:58:41"] },
    ],
    lesson: "row-clean",
    clean:
      "Bayu Cafe pays RM54 three times, but with different ids hours apart: a regular customer, not duplicates. Tan & Sons' RM48,000 is unusual, and their account manager confirms it's the annual stock order. Nothing to remove.",
  },
  {
    id: "stock-weights",
    source: "Rice stock by branch for the reorder plan",
    columns: ["branch", "item", "on hand (kg)"],
    rows: [
      { c: ["Shah Alam", "Rice 10kg bag", "1,240"] },
      { c: ["Klang", "Rice 10kg bag", "980"] },
      { c: ["Ipoh", "Rice 10kg bag", "1,110,000"], bad: "row-units", why: "About 1,000 times the other branches: Ipoh's system reports grams. 1,110,000 g is 1,110 kg, in line with the rest." },
      { c: ["Seremban", "Rice 10kg bag", "870"] },
      { c: ["Melaka", "Rice 10kg bag", "1,020"] },
    ],
    lesson: "row-units",
  },
  {
    id: "sen-ringgit",
    source: "Refunds from three systems",
    columns: ["refund", "system", "amount (RM)"],
    rows: [
      { c: ["R-201", "Web shop", "39.90"] },
      { c: ["R-202", "Store till", "12.50"] },
      { c: ["R-203", "Mobile app", "4590"], bad: "row-units", why: "The app sends amounts in sen. 4590 sen is RM45.90, not RM4,590: a refund 100 times too big in every total." },
      { c: ["R-204", "Web shop", "120.00"] },
      { c: ["R-205", "Mobile app", "1990"], bad: "row-units", why: "Also from the app in sen: RM19.90, not RM1,990." },
      { c: ["R-206", "Store till", "8.00"] },
    ],
    lesson: "row-units",
  },
  {
    id: "signups-test",
    source: "New sign-ups for the marketing dashboard",
    columns: ["user", "email", "country", "plan"],
    rows: [
      { c: ["u-7710", "nurul.h@mailbox.my", "MY", "Pro"] },
      { c: ["u-7711", "qa+test17@ourcompany.my", "MY", "Pro"], bad: "row-test", why: "A QA tester's address ('+test17' on the company domain): an internal test account, not a customer." },
      { c: ["u-7712", "kevin.lim@postbox.sg", "SG", "Free"] },
      { c: ["u-7713", "zz.test.user@example.com", "MY", "Team"], bad: "row-test", why: "'zz test' at example.com, a domain reserved for examples: a dummy sign-up." },
      { c: ["u-7714", "siti.a@mailbox.my", "MY", "Free"] },
      { c: ["u-7715", "arjun.p@inbox.in", "IN", "Pro"] },
    ],
    lesson: "row-test",
  },
  {
    id: "penny-orders",
    source: "Orders for the average order value",
    columns: ["order", "customer", "items", "total (RM)"],
    rows: [
      { c: ["W-3301", "Farah Idris", "3", "142.00"] },
      { c: ["W-3302", "TEST CUSTOMER", "1", "0.01"], bad: "row-test", why: "A RM0.01 order by 'TEST CUSTOMER': someone checking that checkout works. It drags the average down." },
      { c: ["W-3303", "Chong Wei", "1", "29.90"] },
      { c: ["W-3304", "Lakshmi R", "5", "260.50"] },
      { c: ["W-3305", "Azman Yusof", "2", "88.00"] },
    ],
    lesson: "row-test",
  },
  {
    id: "deliveries",
    source: "Deliveries for the on-time report",
    columns: ["parcel", "ordered", "shipped", "delivered"],
    rows: [
      { c: ["P-601", "3 Nov", "4 Nov", "6 Nov"] },
      { c: ["P-602", "3 Nov", "5 Nov", "2 Nov"], bad: "row-sequence", why: "Delivered on 2 Nov, before it was ordered on 3 Nov. One of the dates is wrong (often a day and month swapped)." },
      { c: ["P-603", "4 Nov", "4 Nov", "5 Nov"] },
      { c: ["P-604", "5 Nov", "7 Nov", "9 Nov"] },
      { c: ["P-605", "6 Nov", "9 Nov", "8 Nov"], bad: "row-sequence", why: "Delivered on 8 Nov, a day before it shipped on 9 Nov. Impossible as recorded." },
      { c: ["P-606", "6 Nov", "6 Nov", "7 Nov"] },
    ],
    lesson: "row-sequence",
  },
  {
    id: "leavers",
    source: "Staff records for the headcount report (today is 8 Dec 2026)",
    columns: ["staff", "joined", "left"],
    rows: [
      { c: ["Rina Wong", "Mar 2019", "Aug 2026"] },
      { c: ["Ahmad Zaki", "Jan 2024", "-"] },
      { c: ["Grace Lee", "Sep 2026", "May 2025"], bad: "row-sequence", why: "Left in May 2025, more than a year before joining in Sep 2026: a rehire overwrote the join date, or the dates are swapped." },
      { c: ["Vijay Kumar", "Jun 2021", "-"] },
      { c: ["Nora Halim", "Feb 2020", "Mar 2027"], bad: "row-sequence", why: "A leaving date in March 2027 is in the future: probably a planned date entered early. Counting her as left today would be wrong." },
    ],
    lesson: "row-sequence",
  },
  {
    id: "discounts",
    source: "Promotion results",
    columns: ["promo", "list price", "discount", "paid"],
    rows: [
      { c: ["Raya bundle", "200.00", "20%", "160.00"] },
      { c: ["Staff offer", "80.00", "140%", "-32.00"], bad: "row-impossible", why: "A 140% discount means the shop paid the customer RM32. A typo for 14% (paid RM68.80) or 40% (RM48.00)." },
      { c: ["Members' day", "150.00", "10%", "135.00"] },
      { c: ["Clearance", "60.00", "50%", "30.00"] },
      { c: ["Weekend deal", "120.00", "25%", "100.00"], bad: "row-math", why: "25% off 120.00 is 90.00, not 100.00. Either the discount or the price paid is wrong." },
    ],
    lesson: "row-impossible",
  },
  {
    id: "meter-readings",
    source: "Daily electricity readings for the energy report",
    columns: ["date", "meter (kWh)", "used that day (kWh)"],
    rows: [
      { c: ["1 Dec", "48,210", "-"] },
      { c: ["2 Dec", "48,530", "320"] },
      { c: ["3 Dec", "48,845", "315"] },
      { c: ["4 Dec", "49,170", "352"], bad: "row-math", why: "49,170 - 48,845 = 325, not 352: the day's use doesn't match the meter's change." },
      { c: ["5 Dec", "48,990", "-180"], bad: "row-impossible", why: "A meter only counts up. Going from 49,170 to 48,990 means a misread or a swapped meter, so the -180 can't be real use." },
      { c: ["6 Dec", "49,500", "510"] },
    ],
    lesson: "row-math",
  },
  {
    id: "branch-sales",
    source: "Daily branch sales for the regional review",
    columns: ["branch", "date", "sales (RM)", "note"],
    rows: [
      { c: ["Penang", "1 Dec", "18,450", ""] },
      { c: ["Ipoh", "1 Dec", "0", "closed for renovation"] },
      { c: ["Kuantan", "1 Dec", "9,870", ""] },
      { c: ["Johor Bahru", "1 Dec", "61,200", "year-end sale opening"] },
      { c: ["Kota Bharu", "1 Dec", "7,320", ""] },
    ],
    lesson: "row-clean",
    clean:
      "Ipoh's zero and Johor Bahru's RM61,200 both stand out, and both are explained: the branch was closed, and the other opened its year-end sale. Removing them would hide real events. Nothing to flag.",
  },
  {
    id: "survey-scores",
    source: "Customer survey (scores 1 to 10) for the service report",
    columns: ["response", "store", "score", "submitted"],
    rows: [
      { c: ["S-01", "Bangsar", "9", "2 Dec 10:14"] },
      { c: ["S-02", "Bangsar", "1", "2 Dec 10:20"] },
      { c: ["S-03", "Cheras", "10", "2 Dec 11:02"] },
      { c: ["S-04", "Cheras", "2", "2 Dec 13:45"] },
      { c: ["S-05", "Puchong", "8", "2 Dec 15:31"] },
    ],
    lesson: "row-clean",
    clean:
      "The 1 and 2 are low but within the 1-to-10 scale, from different stores and times. Unhappy customers are exactly what a service report needs to see. Nothing to remove.",
  },
  {
    id: "timesheets",
    source: "Timesheets for payroll",
    columns: ["staff", "start", "end", "hours"],
    math: { a: 1, b: 2, total: 3, op: "hours" },
    rows: [
      { c: ["Hana", "09:00", "17:00", "8.0"] },
      { c: ["Ravi", "08:30", "17:30", "9.0"] },
      { c: ["Jun", "10:00", "16:00", "8.0"], bad: "row-math", why: "10:00 to 16:00 is 6 hours, not 8: payroll would pay two extra hours." },
      { c: ["Hana", "09:00", "17:00", "8.0"], dupOf: 0, bad: "row-duplicate", why: "Hana's same shift appears twice on the same sheet: she'd be paid for 16 hours." },
      { c: ["Mei", "13:00", "21:30", "8.5"] },
    ],
    lesson: "row-duplicate",
  },
];
