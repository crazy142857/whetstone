// Data analytics, hands-on: a SQL query that runs without errors and gives
// the wrong number. Find why. Semantics are standard SQL as in PostgreSQL.

const GAME = {
  slug: "sql-bugs",
  name: "SQL Bug Hunt",
  pillar: "analytics",
  blurb:
    "The query runs, the dashboard fills, and the number is wrong. NULLs that vanish, BETWEEN that skips a day, integer division, OR without brackets. Find the bug before the number reaches a meeting.",
  intro:
    "The worst SQL bugs don't error. They return a plausible number that's quietly wrong: a day missing, a group dropped, a ratio rounded to zero. Each round is a real-looking query and what it returned. Spot why it's wrong.",
  how: [
    "Each round: a question, the query someone wrote, and the result.",
    "Pick the reason the result is wrong.",
    "100 points for the right bug. The reveal shows the fix.",
  ],
  question: "Why is the result wrong?",
  lessons: {
    "null-aggregates": {
      title: "Aggregates skip NULLs",
      summary:
        "COUNT(column), AVG and SUM ignore NULL values. COUNT(*) counts rows; COUNT(email) counts rows with an email. An average over the non-blank values describes only those rows.",
      defend: "Decide what a blank means (zero? unknown?) and say it in the query: COUNT(*) for rows, COALESCE where a blank really is zero.",
    },
    "not-in-null": {
      title: "NOT IN and a NULL return nothing",
      summary:
        "x NOT IN (list) is false or unknown for every row if the list contains a NULL, so the query returns no rows at all. A subquery that can return NULL turns a filter into an empty result.",
      defend: "Use NOT EXISTS, or filter NULLs out of the subquery.",
    },
    "date-ranges": {
      title: "Date ranges on timestamps",
      summary:
        "BETWEEN '2026-11-01' AND '2026-11-30' on a timestamp stops at midnight at the start of 30 November, so almost all of the last day is missing.",
      defend: "Use a half-open range: >= the first day and < the day after the last.",
    },
    "integer-division": {
      title: "Integer division rounds down",
      summary:
        "In many databases (PostgreSQL, SQL Server) dividing one whole number by another gives a whole number: 45 / 120 is 0. Ratios and percentages come out as 0 or 1.",
      defend: "Make one side a decimal before dividing (45 * 1.0 / 120, or a CAST), and multiply by 100 after.",
    },
    precedence: {
      title: "AND binds before OR",
      summary:
        "WHERE region = 'North' AND status = 'paid' OR status = 'shipped' means (North and paid) or (any region and shipped). The missing brackets pull in rows from everywhere.",
      defend: "Put brackets around every OR group in a WHERE clause, even when you think you don't need them.",
    },
    "text-matching": {
      title: "Text doesn't match the way you think",
      summary:
        "'Selangor', 'selangor' and 'Selangor ' are three different values to an equals sign or a case-sensitive LIKE. Groups split and filters miss rows.",
      defend: "Normalise text when matching (LOWER, TRIM), and better still clean it once in the pipeline.",
    },
    "avg-of-avgs": {
      title: "Don't average averages",
      summary:
        "Averaging group averages gives every group the same weight, however many rows it has. A branch with 10 orders counts as much as one with 1,000.",
      defend: "Average the underlying rows, or weight each group's average by its row count.",
    },
    "group-grain": {
      title: "GROUP BY sets the grain",
      summary:
        "Every extra column in GROUP BY splits the groups further. Grouping by a timestamp instead of a date, or adding a name column, turns one row per day into one row per order.",
      defend: "Group by exactly the columns the question asks about, truncating timestamps to the period you want.",
    },
  },
  scenarios: [
    {
      id: "count-email",
      source: "How many customers do we have?",
      situation: "The CRM has 12,400 customer rows. The query returns 9,850.",
      code: "SELECT COUNT(email) AS customers\nFROM customers;",
      options: [
        { t: "COUNT(email) skips customers with no email; COUNT(*) counts every row", right: true },
        { t: "Some customers share an email" },
        { t: "COUNT needs a GROUP BY" },
      ],
      why: "COUNT(column) counts non-NULL values, so the 2,550 customers without an email aren't counted. COUNT(*) gives 12,400.",
      lesson: "null-aggregates",
    },
    {
      id: "avg-discount",
      source: "Average discount per order",
      situation: "Most orders have no discount, stored as NULL. The query says the average discount is 14%.",
      code: "SELECT AVG(discount_pct) AS avg_discount\nFROM orders;",
      options: [
        { t: "AVG can't handle percentages" },
        { t: "Orders should be weighted by value" },
        { t: "AVG skips NULLs, so it's the average of discounted orders only", right: true },
      ],
      why: "With NULL for no discount, AVG averages only orders that had one. If no discount means 0, use AVG(COALESCE(discount_pct, 0)) and the average over all orders comes out much lower.",
      lesson: "null-aggregates",
    },
    {
      id: "not-in",
      source: "Customers who never ordered",
      situation: "Marketing expects a few hundred customers with no orders. The query returns zero rows.",
      code: "SELECT customer_id\nFROM customers\nWHERE customer_id NOT IN (\n  SELECT customer_id FROM orders\n);",
      facts: ["Guest checkouts have a NULL customer_id in orders."],
      options: [
        { t: "Every customer has ordered" },
        { t: "The subquery returns a NULL, so NOT IN is never true", right: true },
        { t: "NOT IN only works with numbers" },
      ],
      why: "Because one value in the list is NULL, \"customer_id NOT IN (..., NULL)\" is unknown for every customer, and the query returns nothing. Use NOT EXISTS, or add WHERE customer_id IS NOT NULL inside the subquery.",
      lesson: "not-in-null",
    },
    {
      id: "between-november",
      source: "November revenue",
      situation: "Finance's November revenue is RM 4.82 million. The query returns RM 4.66 million.",
      code: "SELECT SUM(amount)\nFROM orders\nWHERE ordered_at BETWEEN '2026-11-01' AND '2026-11-30';",
      facts: ["ordered_at is a timestamp."],
      options: [
        { t: "Finance includes tax" },
        { t: "BETWEEN excludes the first day" },
        { t: "The range stops at midnight at the start of 30 November, so that day's orders are left out", right: true },
      ],
      why: "'2026-11-30' means 30 November 00:00:00, so orders later that day fall outside. Use ordered_at >= '2026-11-01' AND ordered_at < '2026-12-01'.",
      lesson: "date-ranges",
    },
    {
      id: "conversion-zero",
      source: "Conversion rate by campaign",
      situation: "Every campaign shows a conversion rate of 0.",
      code: "SELECT campaign,\n       orders / visits * 100 AS conversion_pct\nFROM campaign_stats;",
      facts: ["orders and visits are integer columns, e.g. 45 orders from 1,200 visits."],
      options: [
        { t: "Integer division: 45 / 1200 is 0 before it's multiplied by 100", right: true },
        { t: "The campaigns really converted nobody" },
        { t: "Multiplying by 100 should come first" },
      ],
      why: "Dividing two integers gives an integer, so 45 / 1200 = 0, and 0 × 100 = 0. Write orders * 100.0 / visits (3.75%). Multiplying by 100 first only helps partly: 4500 / 1200 is still rounded down to 3.",
      lesson: "integer-division",
    },
    {
      id: "or-brackets",
      source: "Northern region's active orders",
      situation: "The North has about 300 paid or shipped orders. The query returns 2,140.",
      code: "SELECT COUNT(*)\nFROM orders\nWHERE region = 'North'\n  AND status = 'paid' OR status = 'shipped';",
      options: [
        { t: "Status values are in the wrong case" },
        { t: "AND is applied first, so shipped orders from every region are included", right: true },
        { t: "COUNT(*) counts duplicates" },
      ],
      why: "It reads as (North AND paid) OR shipped, and shipped orders from all regions come in. Write region = 'North' AND status IN ('paid', 'shipped').",
      lesson: "precedence",
    },
    {
      id: "state-case",
      source: "Orders by state",
      situation: "The chart shows Selangor with suspiciously few orders, and three other bars labelled \"selangor\", \"SELANGOR\" and \"Selangor \".",
      code: "SELECT state, COUNT(*)\nFROM orders\nGROUP BY state;",
      options: [
        { t: "Some orders were entered twice" },
        { t: "GROUP BY sorts the states wrongly" },
        { t: "Different case and a trailing space make four separate groups", right: true },
      ],
      why: "To GROUP BY, 'Selangor', 'selangor', 'SELANGOR' and 'Selangor ' are four values. GROUP BY INITCAP(TRIM(state)) joins them for now; cleaning the field in the pipeline fixes it for everyone.",
      lesson: "text-matching",
    },
    {
      id: "like-case",
      source: "Orders mentioning blackout blinds",
      situation: "The query finds 40 orders. Searching the notes by eye finds well over 100.",
      code: "SELECT COUNT(*)\nFROM orders\nWHERE notes LIKE '%Blackout%';",
      options: [
        { t: "LIKE is case-sensitive, so \"blackout\" and \"BLACKOUT\" don't match", right: true },
        { t: "The % signs should be outside the quotes" },
        { t: "LIKE can't search long text" },
      ],
      why: "In PostgreSQL, LIKE matches case exactly. Use ILIKE '%blackout%' or LOWER(notes) LIKE '%blackout%'.",
      lesson: "text-matching",
    },
    {
      id: "group-timestamp",
      source: "Daily sales",
      situation: "A \"daily sales\" table comes back with 31,000 rows for one month instead of about 30.",
      code: "SELECT ordered_at, SUM(amount)\nFROM orders\nWHERE ordered_at >= '2026-11-01' AND ordered_at < '2026-12-01'\nGROUP BY ordered_at;",
      options: [
        { t: "The date filter is wrong" },
        { t: "It groups by the full timestamp, so each order time is its own group", right: true },
        { t: "SUM should be COUNT" },
      ],
      why: "ordered_at includes the time, so nearly every order has its own group. Group by the day: DATE(ordered_at), or DATE_TRUNC('day', ordered_at).",
      lesson: "group-grain",
    },
    {
      id: "group-extra-col",
      source: "Revenue by region",
      situation: "The report should have 5 rows, one per region. It has 1,840.",
      code: "SELECT region, customer_name, SUM(amount)\nFROM orders\nGROUP BY region, customer_name;",
      options: [
        { t: "There are 1,840 regions" },
        { t: "SUM should be outside the SELECT" },
        { t: "Adding customer_name to GROUP BY makes one row per customer per region", right: true },
      ],
      why: "Every column in GROUP BY splits the groups. Drop customer_name (from SELECT and GROUP BY) to get one row per region.",
      lesson: "group-grain",
    },
    {
      id: "avg-of-avg",
      source: "Overall average order value",
      situation: "Branch A had 1,000 orders averaging RM 200; Branch B had 10 orders averaging RM 900. The query says the company's average order is RM 550.",
      code: "SELECT AVG(branch_avg)\nFROM (\n  SELECT branch, AVG(amount) AS branch_avg\n  FROM orders GROUP BY branch\n) b;",
      options: [
        { t: "It averages the two branch averages equally; the real average is about RM 207", right: true },
        { t: "AVG ignores Branch B" },
        { t: "It should use MEDIAN" },
      ],
      why: "(200 + 900) / 2 = 550 treats 10 orders like 1,000. The real average is (1,000 × 200 + 10 × 900) / 1,010 = 209,000 / 1,010, about RM 207. Average the orders directly: SELECT AVG(amount) FROM orders.",
      lesson: "avg-of-avgs",
    },
  ],
};

export default GAME;
