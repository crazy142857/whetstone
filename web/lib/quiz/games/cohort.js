// Business analytics: cohort tables. Each round is a retention table by
// sign-up month and a claim someone made from it. Find what's wrong with
// the claim, or say it holds. Made-up company and numbers; the arithmetic
// is in each `why`.

const GAME = {
  slug: "cohort-check",
  name: "Cohort Check",
  pillar: "business",
  blurb:
    "\"Retention is falling!\" Or is the app just growing? Read retention tables by sign-up month and catch the misleading average, the half-finished month and the promo that skews everything.",
  intro:
    "A cohort table puts customers in groups by when they joined and shows what share are still active one, two, three months later. It's the most honest way to read retention, and still easy to misread. Each round is a table and a claim made from it. Find what's wrong with the claim, or say it holds.",
  how: [
    "Each round: a retention table by sign-up month, and a claim someone made from it.",
    "Pick what's wrong with the claim, or say it holds.",
    "100 points for the right call. The reveal shows the arithmetic.",
  ],
  question: "What's wrong with the claim?",
  noneLabel: "The claim holds",
  lessons: {
    "cc-mix": {
      title: "A blended average mixes old and new customers",
      summary:
        "Overall retention is a weighted average of every cohort. When many new customers join, the average drops even if every cohort behaves exactly as before, because new customers always leave fastest.",
      defend: "Compare cohorts at the same age (month 1 with month 1), not one blended number over time.",
    },
    "cc-young": {
      title: "Young cohorts haven't had time yet",
      summary:
        "The newest cohort has only one or two months of data. A blank cell isn't a zero, and a month still in progress isn't finished. Counting them as zeros makes recent cohorts look terrible.",
      defend: "Only compare months every cohort has fully completed; mark partial months clearly.",
    },
    "cc-same-age": {
      title: "Compare cohorts at the same age",
      summary:
        "January's customers are six months in; May's are one month in. Comparing their retention in the same calendar month compares a mature group with a brand-new one.",
      defend: "Line cohorts up by months since joining, then read down a column.",
    },
    "cc-promo": {
      title: "One unusual cohort can skew everything",
      summary:
        "A big discount or a viral moment brings a large cohort of bargain hunters who leave quickly. Averaged in, they drag the whole number down, though regular customers haven't changed.",
      defend: "Look at the unusual cohort separately, and judge the product on the regular ones.",
    },
    "cc-flatten": {
      title: "Watch where the curve flattens",
      summary:
        "Most products lose many users in the first month or two, then the curve levels off. The level where it flattens, not the early drop, tells you how big the loyal core is. Extending the early drop in a straight line predicts zero customers that never come.",
      defend: "Read the later months to find the floor, and forecast from the floor, not the first drop.",
    },
    "cc-size": {
      title: "Small cohorts swing wildly",
      summary:
        "A cohort of 40 customers can jump 10 points from one person leaving. Big moves in small cohorts are mostly noise.",
      defend: "Show each cohort's size next to its rates, and don't react to swings in tiny cohorts.",
    },
    "cc-survivors": {
      title: "Averages of survivors look too good",
      summary:
        "Work out how long customers stay from the ones still here and you only count the loyal ones; everyone who left early has dropped out of the sum. The answer is always too rosy.",
      defend: "Measure from every customer who joined (a cohort table does this), not only the ones active today.",
    },
    "cc-fine": {
      title: "A fair reading of a cohort table",
      summary:
        "A claim that compares cohorts at the same age, uses only finished months, looks at sizes and treats unusual cohorts apart is what good looks like.",
      defend: "Keep reading cohort tables this way.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "growth-dilutes",
      source: "Monthly business review",
      situation: "Overall month-1 retention across all active customers fell from 52% to 44%, so \"the product is getting worse\".",
      table: {
        columns: ["joined", "customers", "month 1", "month 2", "month 3"],
        rows: [
          ["January", "1,000", "60%", "48%", "45%"],
          ["February", "1,050", "61%", "49%", "45%"],
          ["March", "3,900", "60%", "48%", ""],
          ["April", "4,200", "61%", "", ""],
        ],
      },
      options: [
        { t: "Every cohort keeps about the same share; the average fell because most customers are now new", right: true },
        { t: "The product is getting worse: the average says so" },
        { t: "April's cohort is the problem" },
      ],
      why: "Read down each column: month 1 is 60 to 61% for every cohort, month 2 is 48 to 49%. Nothing got worse. Signing up four times as many people in March and April put far more customers in their leaky first months, which pulls down any blended number.",
      lesson: "cc-mix",
    },
    {
      id: "blank-is-zero",
      source: "Retention dashboard",
      situation: "The dashboard averages each cohort's months 1 to 3 and ranks them. May is bottom with 21%, \"so May's sign-ups are the worst we've had\".",
      table: {
        columns: ["joined", "month 1", "month 2", "month 3", "average shown"],
        rows: [
          ["March", "58%", "46%", "42%", "49%"],
          ["April", "59%", "45%", "41%", "48%"],
          ["May", "62%", "", "", "21%"],
        ],
        note: "Data up to the end of June.",
      },
      options: [
        { t: "May joined too recently: its blank months were counted as zero", right: true },
        { t: "May really is the worst cohort" },
        { t: "The averages should be weighted by cohort size" },
      ],
      why: "May's average is 62% / 3 ≈ 21%: the two months it hasn't reached yet were counted as 0%. On the one month every cohort has, May (62%) is actually the best.",
      lesson: "cc-young",
    },
    {
      id: "calendar-compare",
      source: "Slack message",
      situation: "\"In June, only 41% of January's customers were active, but 62% of May's were. Whatever we changed in May worked!\"",
      table: {
        columns: ["joined", "month 1", "month 2", "month 5"],
        rows: [
          ["January", "60%", "48%", "41%"],
          ["May", "62%", "", ""],
        ],
      },
      options: [
        { t: "It holds: May's customers stay better" },
        { t: "It compares month 5 of one cohort with month 1 of the other", right: true },
        { t: "June was a holiday month" },
      ],
      why: "In June, January's customers were five months in and May's only one. At the same age, month 1, it's 60% against 62%: a 2-point gain, not 21.",
      lesson: "cc-same-age",
    },
    {
      id: "promo-cohort",
      source: "Quarterly report",
      situation: "\"Average month-2 retention fell from 47% to 38% this quarter. Customers are less loyal.\"",
      table: {
        columns: ["joined", "customers", "month 2"],
        rows: [
          ["July", "2,000", "47%"],
          ["August (50% off promo)", "8,000", "33%"],
          ["September", "2,100", "48%"],
        ],
      },
      options: [
        { t: "Customers really are less loyal" },
        { t: "July is too small to count" },
        { t: "One promo cohort drags the average; the regular months held steady", right: true },
      ],
      why: "Weighted: (2,000 × 47% + 8,000 × 33% + 2,100 × 48%) / 12,100 = (940 + 2,640 + 1,008) / 12,100 ≈ 38%. Without August, July and September are 47 to 48%, as before. The bargain hunters left; regular customers didn't change.",
      lesson: "cc-promo",
    },
    {
      id: "straight-line",
      source: "Board forecast",
      situation: "\"We lose 15 points of each cohort a month, so by month 5 everyone has gone. We need a new product.\"",
      table: {
        columns: ["joined", "month 1", "month 2", "month 3", "month 4", "month 5"],
        rows: [
          ["January", "55%", "40%", "34%", "32%", "31%"],
          ["February", "56%", "41%", "35%", "33%", ""],
        ],
      },
      options: [
        { t: "The drop slows: retention levels off around 31 to 33%", right: true },
        { t: "It holds: 15 points a month is the trend" },
        { t: "February is better, so the problem is solved" },
      ],
      why: "The drop is 15 points from month 1 to 2, then 6, then 2, then 1. The curve flattens near 31 to 33%: about a third of customers stay. A straight line from the first drop predicts zero; the data doesn't.",
      lesson: "cc-flatten",
    },
    {
      id: "tiny-cohort",
      source: "Weekly email",
      situation: "\"The B2B cohort's month-2 retention jumped from 70% to 85%. The new onboarding call works!\"",
      table: {
        columns: ["joined", "customers", "month 2"],
        rows: [
          ["B2B, April", "20", "70%"],
          ["B2B, May", "20", "85%"],
        ],
      },
      options: [
        { t: "Month 2 is too early to judge" },
        { t: "It holds: 15 points is a big jump" },
        { t: "With 20 customers, 15 points is three people; that's within normal noise", right: true },
      ],
      why: "70% of 20 is 14 customers and 85% is 17: three people. Cohorts this small swing that much by chance. Wait for more cohorts, or try the call on more customers, before crediting it.",
      lesson: "cc-size",
    },
    {
      id: "fair-improvement",
      source: "Product review",
      situation: "\"Since the new welcome tour in March, month-1 retention is up about 6 points, on cohorts of 3,000 or more, and month 2 is up too.\"",
      table: {
        columns: ["joined", "customers", "month 1", "month 2"],
        rows: [
          ["January", "3,100", "55%", "43%"],
          ["February", "3,000", "54%", "42%"],
          ["March (tour)", "3,200", "61%", "48%"],
          ["April (tour)", "3,050", "60%", "47%"],
        ],
      },
      options: [
        { t: "It compares different calendar months" },
        { t: "The cohorts are too small" },
        { t: "The average is skewed by one cohort" },
      ],
      why: "Same age compared (month 1 with month 1, month 2 with month 2), every month shown is complete, cohorts are large and similar in size, and both tour cohorts improve: 54 to 55% before, 60 to 61% after. The claim holds (though a holdout group would prove it was the tour).",
      lesson: "cc-fine",
    },
    {
      id: "partial-month",
      source: "Live dashboard, 10 June",
      situation: "\"June's month-0 activity is only 18%. Something broke in onboarding this month!\"",
      table: {
        columns: ["joined", "active in joining month"],
        rows: [
          ["April", "71%"],
          ["May", "70%"],
          ["June (so far)", "18%"],
        ],
      },
      options: [
        { t: "Onboarding broke in June" },
        { t: "June is only 10 days old; many sign-ups haven't had time to be active", right: true },
        { t: "April and May are wrong" },
      ],
      why: "On 10 June, June's cohort has had 10 days at most, and someone who joined this morning has had a few hours. A month in progress can't be compared with finished ones; check again in July.",
      lesson: "cc-young",
    },
    {
      id: "same-age-fair",
      source: "Investor update",
      situation: "\"Month-3 retention has improved for three cohorts in a row, from 30% to 36%, on cohorts of about 5,000 each.\"",
      table: {
        columns: ["joined", "customers", "month 3"],
        rows: [
          ["Q1", "5,200", "30%"],
          ["Q2", "4,900", "33%"],
          ["Q3", "5,100", "36%"],
        ],
      },
      options: [
        { t: "Q3 hasn't reached month 3 yet" },
        { t: "The cohorts are too small to tell" },
        { t: "It's a blended average of old and new customers" },
      ],
      why: "Each cohort is read at the same age (month 3), each has finished month 3, and with about 5,000 customers each, a 3-point step is about 150 people a time, well beyond chance. The claim holds.",
      lesson: "cc-fine",
    },
    {
      id: "survivor-average",
      source: "Customer success report",
      situation: "\"Our average customer stays about 10 months.\" It was worked out from the customers who are active today.",
      table: {
        columns: ["joined", "customers", "still active", "average months of the active ones"],
        rows: [
          ["2025", "6,000", "900", "20"],
          ["2026", "9,000", "3,600", "8"],
        ],
      },
      options: [
        { t: "It leaves out everyone who already left, who stayed far shorter", right: true },
        { t: "It holds: it's a weighted average" },
        { t: "2026 is too young to include" },
      ],
      why: "Only 4,500 of 15,000 customers are still active, and they're the ones who stayed. The 10,500 who left (many in their first months) aren't in the average at all, so 10 months overstates how long a typical customer stays: (900 × 20 + 3,600 × 8) / 4,500 = 10.4 months for the survivors alone.",
      lesson: "cc-survivors",
    },
    {
      id: "viral-spike",
      source: "Growth review",
      situation: "\"Retention is collapsing: month-1 fell from 58% to 39% overall in October.\"",
      table: {
        columns: ["joined", "customers", "month 1"],
        rows: [
          ["August", "2,500", "58%"],
          ["September", "2,600", "57%"],
          ["October (TikTok video went viral)", "21,000", "36%"],
        ],
      },
      options: [
        { t: "The product broke in October" },
        { t: "August is too small" },
        { t: "A viral wave of curious visitors leaves fast; regular cohorts are unchanged", right: true },
      ],
      why: "October's 21,000 sign-ups, mostly curious visitors, kept 36%. August and September kept 57 to 58%, as usual. Look at October apart: the 36% of 21,000 is still 7,560 customers, more than three normal months together.",
      lesson: "cc-promo",
    },
  ],
};

export default GAME;
