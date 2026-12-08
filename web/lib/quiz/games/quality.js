// Data quality: look at a small extract before it goes into a report, and
// say what's wrong with it (or that it's fine). Made-up rows throughout.

const GAME = {
  slug: "dirty-data",
  name: "Dirty Data",
  pillar: "quality",
  blurb:
    "Duplicate customers, 1900-01-01 birthdays, prices in sen and ringgit in one column, a test account that bought RM 999,999. Spot what would wreck the report, or wave a clean extract through.",
  intro:
    "Bad data rarely announces itself. It hides in placeholder dates, mixed units, test accounts, near-duplicates and quietly missing rows. Each round is a small extract about to go into a report. Find the problem before your boss does, and don't cry wolf at clean data.",
  how: [
    "Each round: a few rows from a table and what they're about to be used for.",
    "Pick the problem that would make the result wrong, or say it's clean.",
    "100 points for the right call. Some extracts really are fine.",
  ],
  question: "What would make this report wrong?",
  noneLabel: "Nothing serious: it's fine to use",
  lessons: {
    duplicates: {
      title: "Near-duplicates",
      summary:
        "The same customer entered twice with a different spelling, spacing or case counts as two. Exact-match de-duplication misses them, so counts are inflated and histories split.",
      defend: "Normalise before matching (case, spaces, punctuation, phone formats) and match on several fields, not just the name.",
    },
    placeholders: {
      title: "Placeholder values",
      summary:
        "Systems fill blanks with defaults: 1900-01-01, 0, 999, \"N/A\", \"test\". They look like real values, so averages and ranges quietly include them.",
      defend: "List each field's known placeholder values and treat them as missing before calculating anything.",
    },
    units: {
      title: "Mixed units",
      summary:
        "One column holding ringgit and sen, metres and millimetres, or monthly and yearly amounts gives totals that are off by orders of magnitude for some rows.",
      defend: "Check ranges by source or by row type, and convert to one unit, recorded in the column name or documentation.",
    },
    "test-records": {
      title: "Test and internal records",
      summary:
        "Test accounts, staff purchases and demo orders live in production systems. One test order for RM 999,999 can make a month look like a record.",
      defend: "Flag test and internal accounts at the source, and exclude them by flag, not by eyeballing.",
    },
    missing: {
      title: "Missing isn't random",
      summary:
        "Blanks often cluster: one branch never fills a field, or a form change made it optional. Averages over what's left then describe only part of the business.",
      defend: "Look at where missing values come from (by source, branch, date) before averaging or dropping them.",
    },
    consistency: {
      title: "Values that can't all be true",
      summary:
        "A delivery before its order, an age of 7 with a driving licence, a refund bigger than the sale. Each field looks fine; together they're impossible.",
      defend: "Add cross-field checks (dates in order, totals equal the sum of parts) and send failures back to the source.",
    },
    "fair-data": {
      title: "Clean data looks unremarkable",
      summary:
        "Real data is uneven: big customers, quiet days, a few blanks in optional fields. Treating every oddity as an error wastes time and can delete true information.",
      defend: "Ask whether the oddity would change the answer to this report's question. If not, note it and move on.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "dup-customers",
      source: "Customer count for the board",
      situation: "These rows come from the CRM. The board pack will show the number of active customers.",
      table: {
        columns: ["customer_id", "name", "phone"],
        rows: [
          ["C-1041", "Tan Mei Ling", "012-345 6789"],
          ["C-2290", "TAN MEI LING", "0123456789"],
          ["C-1187", "Arif Rahman", "019-888 1200"],
          ["C-3012", "Tan  Mei Ling", "+60 12-345 6789"],
        ],
      },
      options: [
        { t: "Names are in different cases" },
        { t: "Three rows are the same person with differently formatted names and phones", right: true },
        { t: "Phone numbers should be stored as numbers" },
      ],
      why: "C-1041, C-2290 and C-3012 have the same name and the same phone once case, spaces and the +60 prefix are normalised. Counted as three customers, they inflate the number and split her history.",
      lesson: "duplicates",
    },
    {
      id: "birthday-1900",
      source: "Average customer age",
      situation: "Marketing wants the average age of customers who bought online this year.",
      table: {
        columns: ["customer_id", "date_of_birth"],
        rows: [
          ["C-501", "1988-04-12"],
          ["C-502", "1900-01-01"],
          ["C-503", "1995-11-30"],
          ["C-504", "1900-01-01"],
          ["C-505", "1979-07-08"],
        ],
      },
      options: [
        { t: "Some customers are very old" },
        { t: "Dates are in the wrong format" },
        { t: "1900-01-01 is the system's default for a blank birthday", right: true },
      ],
      why: "Two of five rows are 1900-01-01, the default for \"not given\". Counted as 126-year-olds, they push the average up by decades. Treat the placeholder as missing first.",
      lesson: "placeholders",
    },
    {
      id: "sen-ringgit",
      source: "Total revenue by channel",
      situation: "Online orders come from the web shop; store orders from the till system. Both are loaded into one amount column.",
      table: {
        columns: ["order", "channel", "amount"],
        rows: [
          ["W-88", "Online", "45900"],
          ["S-12", "Store", "512.00"],
          ["W-89", "Online", "12950"],
          ["S-13", "Store", "129.50"],
        ],
      },
      options: [
        { t: "Online amounts are in sen and store amounts in ringgit", right: true },
        { t: "Online orders are much bigger than store orders" },
        { t: "Store amounts have too many decimal places" },
      ],
      why: "W-89's 12950 against S-13's 129.50 is the giveaway: same products, a factor of 100. The web shop stores sen. Summed together, online revenue is 100 times too big.",
      lesson: "units",
    },
    {
      id: "test-order",
      source: "Biggest customers this month",
      situation: "Sales wants the top customers by spend for November.",
      table: {
        columns: ["customer", "email", "spend (RM)"],
        rows: [
          ["QA Tester", "qa+nov@whetco.example", "999,999.00"],
          ["Lim Hardware", "orders@limhw.example", "84,200.00"],
          ["Siti Curtains", "siti@siticurtain.example", "61,750.00"],
        ],
      },
      options: [
        { t: "Spend should be rounded to whole ringgit" },
        { t: "The first row is a test account, not a customer", right: true },
        { t: "Emails shouldn't be in a sales report" },
      ],
      why: "\"QA Tester\" with a plus-addressed company email and a round 999,999 is a test order. It would top the list and inflate November's total. Exclude flagged test accounts at the source.",
      lesson: "test-records",
    },
    {
      id: "missing-branch",
      source: "Average delivery time",
      situation: "Operations wants average delivery time by month. Rows with no delivery date are dropped before averaging.",
      table: {
        columns: ["branch", "orders", "with delivery date"],
        rows: [
          ["Klang Valley", "4,100", "4,060"],
          ["Penang", "1,250", "1,230"],
          ["Sabah", "620", "0"],
        ],
      },
      options: [
        { t: "Sabah never records delivery dates, so the average leaves out the slowest region", right: true },
        { t: "Penang has a few missing dates" },
        { t: "Klang Valley has too many orders" },
      ],
      why: "The blanks aren't random: all 620 come from Sabah, which has the longest deliveries. Dropping them makes the company look faster than it is. A few blanks elsewhere don't change the answer.",
      lesson: "missing",
    },
    {
      id: "delivered-before",
      source: "Delivery performance",
      situation: "These rows feed the on-time delivery percentage.",
      table: {
        columns: ["order", "ordered", "delivered"],
        rows: [
          ["D-310", "2026-11-02", "2026-11-05"],
          ["D-311", "2026-11-03", "2026-10-30"],
          ["D-312", "2026-11-03", "2026-11-04"],
        ],
      },
      options: [
        { t: "D-312 was delivered too quickly" },
        { t: "Dates should include times" },
        { t: "D-311 was delivered before it was ordered", right: true },
      ],
      why: "A delivery four days before the order is impossible, so one of the dates is wrong (often a manual entry or a reused order number). It would count as early and on time. Cross-field checks catch these.",
      lesson: "consistency",
    },
    {
      id: "refund-bigger",
      source: "Net sales",
      situation: "Refunds are subtracted from sales for net sales by store.",
      table: {
        columns: ["receipt", "sale (RM)", "refund (RM)"],
        rows: [
          ["R-77", "320.00", "0.00"],
          ["R-78", "150.00", "1,500.00"],
          ["R-79", "89.90", "89.90"],
        ],
      },
      options: [
        { t: "R-79 was fully refunded" },
        { t: "R-78's refund is ten times its sale", right: true },
        { t: "R-77 has no refund" },
      ],
      why: "A refund can't be bigger than the sale it reverses. RM 1,500 on a RM 150 receipt is probably a typed extra zero, and it would push the store's net sales down by RM 1,350. A full refund (R-79) is normal.",
      lesson: "consistency",
    },
    {
      id: "fair-big-customer",
      source: "Top customers",
      situation: "Sales wants the top customers by spend for the quarter.",
      table: {
        columns: ["customer", "spend (RM)", "orders"],
        rows: [
          ["Grand Vista Hotel", "412,600", "38"],
          ["Lim Hardware", "84,200", "21"],
          ["Siti Curtains", "61,750", "19"],
        ],
      },
      options: [
        { t: "Grand Vista's spend is an outlier and should be removed" },
        { t: "Order counts should be weighted" },
        { t: "Spend should be shown in thousands" },
      ],
      why: "A hotel fitting out its rooms really can spend five times more than a shop, over 38 real orders. A big value isn't an error; it's the answer to \"who are our top customers\". Nothing here would make the report wrong.",
      lesson: "fair-data",
    },
    {
      id: "fair-optional-blank",
      source: "Orders by state",
      situation: "These rows feed a count of orders by state. The \"company name\" field is optional.",
      table: {
        columns: ["order", "state", "company name"],
        rows: [
          ["O-901", "Selangor", ""],
          ["O-902", "Johor", "Lim Hardware"],
          ["O-903", "Selangor", ""],
          ["O-904", "Perak", ""],
        ],
      },
      options: [
        { t: "Most orders have no company name" },
        { t: "Two orders are from Selangor" },
        { t: "Perak has only one order" },
      ],
      why: "Blank company names are expected for personal customers, and the report doesn't use the field. States are all present and valid. Nothing here changes a count of orders by state.",
      lesson: "fair-data",
    },
    {
      id: "zero-price",
      source: "Average selling price",
      situation: "Product managers want the average selling price of motorised blinds this month.",
      table: {
        columns: ["line", "product", "price (RM)"],
        rows: [
          ["1", "Motorised blind", "1,280.00"],
          ["2", "Motorised blind", "0.00"],
          ["3", "Motorised blind", "1,190.00"],
          ["4", "Motorised blind", "0.00"],
        ],
      },
      options: [
        { t: "Prices should have no decimals" },
        { t: "Rows 1 and 3 have different prices" },
        { t: "Zero prices are free replacements or a blank default, and would halve the average", right: true },
      ],
      why: "Two of four lines at 0.00 cut the average from about RM 1,235 to RM 618. Zero is often \"no price entered\" or a warranty replacement. Either way it isn't a selling price, so check what it means and exclude it.",
      lesson: "placeholders",
    },
    {
      id: "dup-order-lines",
      source: "Units sold",
      situation: "An extract was built by appending two exports that overlapped by one day.",
      table: {
        columns: ["order", "line", "date", "units"],
        rows: [
          ["K-40", "1", "2026-11-30", "2"],
          ["K-41", "1", "2026-11-30", "5"],
          ["K-40", "1", "2026-11-30", "2"],
          ["K-41", "1", "2026-11-30", "5"],
          ["K-42", "1", "2026-12-01", "1"],
        ],
      },
      options: [
        { t: "Units on 30 November are double: the overlapping day's lines appear twice", right: true },
        { t: "K-42 is in a different month" },
        { t: "Every order has only one line" },
      ],
      why: "K-40 line 1 and K-41 line 1 appear twice with identical values: the overlap day was appended twice. Order plus line is the key, so it should never repeat. A uniqueness check on the key catches this.",
      lesson: "duplicates",
    },
    {
      id: "monthly-yearly",
      source: "Contract value report",
      situation: "Service contracts from two sales teams are loaded into one \"contract value\" column.",
      table: {
        columns: ["contract", "team", "value (RM)"],
        rows: [
          ["SC-1", "Corporate", "36,000"],
          ["SC-2", "Retail", "250"],
          ["SC-3", "Corporate", "48,000"],
          ["SC-4", "Retail", "300"],
        ],
      },
      options: [
        { t: "Corporate contracts are bigger" },
        { t: "Retail likely records monthly fees, Corporate annual values", right: true },
        { t: "Values should be in thousands" },
      ],
      why: "Retail's 250 and 300 look like monthly fees, while Corporate's are yearly. Totals and averages across the two mean nothing until both are in one unit. Confirm with each team and convert.",
      lesson: "units",
    },
  ],
};

export default GAME;
