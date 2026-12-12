// Build the Flow briefs. Made-up company and numbers. fresh in minutes,
// budget in units (~RM 1,000 a month).

export const FLOW_LESSONS = {
  "bf-fresh-enough": {
    game: "build-the-flow",
    title: "Fresh enough, not as fresh as possible",
    summary:
      "Streaming costs more to build and run. If people look at a report once a week, a nightly batch is plenty; spend the difference on something they'll notice.",
    defend: "Ask how soon after something happens someone would act on it. That's the freshness you need.",
  },
  "bf-realtime": {
    game: "build-the-flow",
    title: "When minutes matter, batch won't do",
    summary:
      "Fraud, stock-outs on a sale day and machine faults need acting on within minutes. A nightly job tells you tomorrow what went wrong today.",
    defend: "Stream only the few events where a minute's delay costs money, and alert on them.",
  },
  "bf-prod": {
    game: "build-the-flow",
    title: "Keep reports off the live system",
    summary:
      "Querying the system customers use is quick to set up, and slows checkout when someone runs a big report at month-end.",
    defend: "Copy the data out to a warehouse and point reports there.",
  },
  "bf-access": {
    game: "build-the-flow",
    title: "Files you send can't be unsent",
    summary:
      "A spreadsheet on a shared drive or in an email goes wherever it's forwarded. Sensitive data needs a place where access is checked every time someone looks.",
    defend: "Keep sensitive data in a governed store and share a link to a dashboard, not a copy.",
  },
  "bf-volume": {
    game: "build-the-flow",
    title: "Spreadsheets have a ceiling",
    summary:
      "A shared spreadsheet is fine for a few thousand rows. Millions of clicks, readings or transactions need a real store.",
    defend: "Estimate a year's rows before choosing where to keep them.",
  },
};

export const SCENARIOS = [
  { id: "weekly-sales", kind: "report", lesson: "bf-fresh-enough", brief: "Regional managers review last week's sales every Monday morning. Sales figures are commercially sensitive.", fresh: 1440 * 3, budget: 4, secure: true, protectProd: true, big: null, noManual: true },
  { id: "fraud", kind: "alert", lesson: "bf-realtime", brief: "The card payments team must be alerted within five minutes when a store's refunds spike, so they can call the store.", fresh: 5, budget: 7, secure: true, protectProd: true, big: "2 million payments a month", noManual: true },
  { id: "checkout", kind: "report", lesson: "bf-prod", brief: "The online shop wants an hourly view of orders. Last month a report on the live database slowed checkout during a sale.", fresh: 60, budget: 5, secure: false, protectProd: true, big: "300,000 orders a month", noManual: true },
  { id: "salaries", kind: "report", lesson: "bf-access", brief: "HR wants a monthly headcount and salary cost report for department heads, each seeing only their own department. The payroll system is live all month.", fresh: 1440 * 7, budget: 4, secure: true, protectProd: true, big: null, noManual: true },
  { id: "web-clicks", kind: "report", lesson: "bf-volume", brief: "Marketing wants to see yesterday's website clicks by campaign. The site gets about 5 million clicks a month, logged in the website's own database.", fresh: 1440, budget: 4, secure: false, protectProd: true, big: "5 million clicks a month", noManual: true },
  { id: "machines", kind: "alert", lesson: "bf-realtime", brief: "The factory wants an alert within a minute or two when a machine's temperature goes over its limit, to stop the line.", fresh: 2, budget: 6, secure: false, protectProd: false, big: "readings every second from 40 machines", noManual: true },
  { id: "board-pack", kind: "report", lesson: "bf-fresh-enough", brief: "The finance team builds a monthly board pack from the month's closed figures. Board numbers are confidential until the meeting.", fresh: 1440 * 7, budget: 4, secure: true, protectProd: true, big: null, noManual: true },
  { id: "stock", kind: "report", lesson: "bf-prod", brief: "Store managers check stock levels a few times a day. The stock system is old and slows down when it's queried heavily.", fresh: 120, budget: 5, secure: false, protectProd: true, big: "80,000 products across 40 stores", noManual: true },
];
