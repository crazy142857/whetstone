// Business analytics: metrics that drive the right decisions. Funnels,
// cohorts, targets, seasonality and vanity metrics, with small tables whose
// numbers are worked through in the reveal (checked in tests/quiz.test.mjs).

const GAME = {
  slug: "kpi",
  name: "KPI Check",
  pillar: "business",
  blurb:
    "Conversion is up, but sales are flat. A target hit perfectly. The newest customers look the most loyal. Read the business numbers the way a sharp analyst would.",
  intro:
    "Business numbers are easy to report and easy to misread. A ratio can rise while the business shrinks, a target can be hit in ways that hurt, and comparing the wrong months makes any trend. Each round is a number someone is about to present. What should they say?",
  how: [
    "Each round: a business metric, a small table and a claim.",
    "Pick the reading that holds up, or the metric that should be used instead.",
    "100 points for the best call. The reveal works through the numbers.",
  ],
  question: "What's the right reading?",
  lessons: {
    "funnel": {
      title: "Read the whole funnel",
      summary:
        "A conversion rate is a ratio: it rises if purchases go up, or if visitors go down. Judging one step of a funnel alone hides where the business actually gained or lost.",
      defend: "Look at the counts at each step, not only the rates, and ask what changed above the step you're measuring.",
    },
    cohorts: {
      title: "Compare like with like: cohorts",
      summary:
        "Customers who joined recently haven't had time to leave, so they always look loyal. Mixing customers of different ages hides whether retention is getting better or worse.",
      defend: "Group customers by when they joined and compare each group at the same age (month 1, month 3, month 6).",
    },
    goodhart: {
      title: "A target changes behaviour",
      summary:
        "When a measure becomes a target, people improve the measure, not always the thing it stood for. Calls get shorter by hanging up; tickets close by reopening new ones.",
      defend: "Pair each target with a guard metric that would show gaming (quality, repeat contacts, complaints), and review both.",
    },
    seasonality: {
      title: "Compare the same season",
      summary:
        "Many businesses have strong seasons: school holidays, festive periods, year-end. Comparing a month with the one before often shows the season, not the business.",
      defend: "Compare with the same period last year, or use a seasonally adjusted series, before calling a trend.",
    },
    vanity: {
      title: "Vanity metrics",
      summary:
        "Total sign-ups, page views and followers only go up, so they always look good. They rarely tell you whether the business is healthier.",
      defend: "Prefer metrics tied to value and that can go down: active customers, repeat purchase rate, revenue per customer, margin.",
    },
    "leading": {
      title: "Lagging and leading indicators",
      summary:
        "Revenue and churn tell you what already happened. By the time they move, it's late to act. Leading indicators (pipeline, usage, complaints) move first.",
      defend: "Track a few leading indicators that tend to move before your outcome metric, and act on them.",
    },
    mix: {
      title: "Mix changes the average",
      summary:
        "An average across products, regions or customer types can move just because the mix shifted, with no change inside any group.",
      defend: "Split the metric by segment before concluding anything changed: check rates within groups and the share of each group.",
    },
  },
  scenarios: [
    {
      id: "conversion-up",
      source: "Marketing update",
      situation: "Marketing reports that website conversion jumped from 2.0% to 2.5% in November and calls it a great month.",
      table: {
        columns: ["month", "visitors", "orders", "conversion"],
        rows: [
          ["October", "100,000", "2,000", "2.0%"],
          ["November", "72,000", "1,800", "2.5%"],
        ],
      },
      options: [
        { t: "A great month: conversion rose by a quarter" },
        { t: "Orders fell by 200: conversion rose because visitors fell by 28%", right: true },
        { t: "Conversion can't be compared between months" },
      ],
      why: "1,800 / 72,000 = 2.5%, up from 2.0%, but orders fell from 2,000 to 1,800. The rate improved because fewer, keener visitors came. The real story is the drop in traffic, which is where to look.",
      lesson: "funnel",
    },
    {
      id: "funnel-step",
      source: "Checkout review",
      situation: "After a redesign, the checkout page's completion rate rose from 60% to 75%. Where should the team look before celebrating?",
      table: {
        columns: ["step", "before", "after"],
        rows: [
          ["Added to cart", "10,000", "10,000"],
          ["Reached checkout", "5,000", "3,200"],
          ["Paid", "3,000", "2,400"],
        ],
      },
      options: [
        { t: "Nowhere: completion is up 15 points" },
        { t: "At the payment provider" },
        { t: "At the cart: far fewer people reach checkout, so purchases fell by 600", right: true },
      ],
      why: "Checkout completion went from 3,000/5,000 = 60% to 2,400/3,200 = 75%, but only 3,200 reached checkout instead of 5,000. Payments fell from 3,000 to 2,400. The redesign seems to have pushed people out before checkout.",
      lesson: "funnel",
    },
    {
      id: "new-loyal",
      source: "Customer success",
      situation: "A slide says customers who joined this year are far more loyal: 92% are still active, against 61% of customers who joined in earlier years.",
      options: [
        { t: "Great: onboarding has improved" },
        { t: "Newer customers have had less time to leave; compare each year's customers at the same age", right: true },
        { t: "Older customers are less valuable" },
      ],
      why: "A customer who joined in October has had two months to leave; one from 2022 has had years. Compare retention at the same age (say, month 6) for each year's cohort to see whether loyalty really improved.",
      lesson: "cohorts",
    },
    {
      id: "cohort-table",
      source: "Retention review",
      situation: "Is retention getting better or worse? Share of each quarter's new customers still buying, by months since joining:",
      table: {
        columns: ["joined", "month 3", "month 6"],
        rows: [
          ["Q1", "70%", "55%"],
          ["Q2", "64%", "48%"],
          ["Q3", "58%", "—"],
        ],
      },
      options: [
        { t: "Better: overall active customers are up" },
        { t: "Can't tell until Q3 reaches month 6" },
        { t: "Worse: each newer cohort keeps fewer customers at the same age", right: true },
      ],
      why: "At month 3, retention fell from 70% to 64% to 58%; at month 6 from 55% to 48%. Each new group is keeping fewer customers. Total actives can still rise if acquisition is growing, which hides it.",
      lesson: "cohorts",
    },
    {
      id: "call-time",
      source: "Contact centre",
      situation: "After the target \"average call under 4 minutes\" was set, average call time fell from 6.5 to 3.8 minutes. Repeat calls within a week rose from 12% to 31%.",
      options: [
        { t: "Calls are short because issues aren't being solved; add first-contact resolution as a guard metric", right: true },
        { t: "Great efficiency gain: the target worked" },
        { t: "Raise the target to 3 minutes" },
      ],
      why: "Customers calling back far more often means calls are being cut short. The target improved the measure, not the service. Pair it with first-contact resolution or repeat-call rate so both must be met.",
      lesson: "goodhart",
    },
    {
      id: "december-jump",
      source: "Monthly sales review",
      situation: "December sales are up 38% on November. The sales head wants to raise next year's forecast.",
      table: {
        columns: ["month", "2025", "2026"],
        rows: [
          ["November", "RM 2.0 m", "RM 2.1 m"],
          ["December", "RM 2.9 m", "RM 2.9 m"],
        ],
      },
      options: [
        { t: "Raise the forecast: 38% is a big jump" },
        { t: "Compare with last December: flat year on year, while November was up 5%", right: true },
        { t: "December was a bad month" },
      ],
      why: "December is always bigger: 2.9 / 2.1 is about 38% this year and 2.9 / 2.0 = 45% last year. Against last December, sales are flat (2.9 vs 2.9), after November grew 5%. The jump is the season, and growth actually stalled.",
      lesson: "seasonality",
    },
    {
      id: "raya",
      source: "Store performance",
      situation: "April sales fell 20% on March. A manager wants to cut store staff.",
      facts: ["Hari Raya fell in late March this year and in mid-April last year."],
      options: [
        { t: "Cut staff: a 20% drop is serious" },
        { t: "Compare April with last April directly" },
        { t: "Compare March and April together with the same two months last year, since the festive peak moved", right: true },
      ],
      why: "The festive spending moved from April to March. Comparing April with last April would look even worse, because last April had the festival. Combining the two months each year compares like with like.",
      lesson: "seasonality",
    },
    {
      id: "signups",
      source: "App launch",
      situation: "The app team presents total sign-ups climbing from 10,000 to 40,000 over a year as proof the app is a success.",
      options: [
        { t: "Ask how many use the app each month and how many order through it", right: true },
        { t: "Agree: 4× growth is excellent" },
        { t: "Ask for daily sign-ups instead" },
      ],
      why: "A running total can only rise. What matters is whether people keep using it and buy through it. Monthly active users and orders through the app can go down, so they tell you something.",
      lesson: "vanity",
    },
    {
      id: "complaints-lead",
      source: "Churn review",
      situation: "Churn among business customers jumped in Q3. The team only looks at churn monthly. What would have warned them earlier?",
      options: [
        { t: "Weekly revenue" },
        { t: "Rising complaints and falling orders per customer in the months before", right: true },
        { t: "Last year's churn rate" },
      ],
      why: "Churn is a lagging measure: by the time a customer leaves, it's too late. Complaints and a fall in order frequency usually come first, so tracking them gives time to act.",
      lesson: "leading",
    },
    {
      id: "avg-order-mix",
      source: "Sales update",
      situation: "Average order value fell from RM 540 to RM 480. The sales head says customers are spending less per order.",
      table: {
        columns: ["product line", "avg order", "share of orders"],
        rows: [
          ["Curtains (before)", "RM 300", "40%"],
          ["Blinds (before)", "RM 700", "60%"],
          ["Curtains (after)", "RM 300", "55%"],
          ["Blinds (after)", "RM 700", "45%"],
        ],
      },
      options: [
        { t: "The sales head is right: spending per order is down" },
        { t: "Prices must have fallen" },
        { t: "Nothing changed within either line: a bigger share of orders are curtains", right: true },
      ],
      why: "Before: 0.4 × 300 + 0.6 × 700 = 540. After: 0.55 × 300 + 0.45 × 700 = 480. Each line's average is unchanged; the mix moved towards cheaper curtains. That's a different problem (or none) from customers spending less.",
      lesson: "mix",
    },
    {
      id: "tickets-closed",
      source: "IT helpdesk",
      situation: "The helpdesk was set a target of closing 95% of tickets within 2 days. It now closes 98%, and staff satisfaction with IT has fallen.",
      options: [
        { t: "Ask for a lower target so staff relax" },
        { t: "Check reopened tickets and duplicates: tickets may be closed early and logged again", right: true },
        { t: "Celebrate: 98% is above target" },
      ],
      why: "When satisfaction falls while the closure rate rises, check whether tickets are being closed before they're fixed. Reopen rates and duplicate tickets are the guard metrics that show it.",
      lesson: "goodhart",
    },
    {
      id: "pipeline-leading",
      source: "Sales forecast",
      situation: "Quarterly revenue is on target. New quotes issued have fallen 30% over the last two months.",
      options: [
        { t: "Revenue is on target, so all is well" },
        { t: "Next quarter is at risk: quotes now are revenue later", right: true },
        { t: "Fewer quotes means better quality quotes" },
      ],
      why: "Revenue this quarter reflects quotes issued months ago. A 30% fall in quotes is a leading sign that revenue will fall later. Acting now (on marketing or sales capacity) is cheaper than explaining a missed quarter.",
      lesson: "leading",
    },
  ],
};

export default GAME;
