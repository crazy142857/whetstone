// Value or Effort: a team's request list for the quarter. Sort each request
// into one box of the value/effort grid. Value means a decision changed,
// time saved or a risk reduced, not who asked or how impressive it sounds.
// Each item lists the boxes that fit (`right`), and why. Scored per item.
// Made-up company, teams and numbers.

export const BOXES = ["Quick win", "Big bet", "Fill-in", "Money pit"];
export const BOX_HELP = {
  "Quick win": "high value, little effort: do it now",
  "Big bet": "high value, a lot of effort: plan it, slice it",
  "Fill-in": "low value, little effort: only with spare time",
  "Money pit": "low value, a lot of effort: say no",
};

export const VE_LESSONS = {
  "ve-quick-win": {
    game: "value-effort",
    title: "Do the quick wins first",
    summary:
      "Small jobs that save real time or fix a real problem pay back within weeks. They're easy to forget because nobody senior is asking for them.",
    defend: "Spot requests with clear value and days of effort, and clear them early in the quarter.",
  },
  "ve-big-bet": {
    game: "value-effort",
    title: "Slice the big bets",
    summary:
      "Valuable but large work is where most of the value is, and where most projects stall. Doing it in slices that each deliver something keeps it from becoming a money pit.",
    defend: "Take on one big bet at a time, and break it into steps that each give the business something usable.",
  },
  "ve-fill-in": {
    game: "value-effort",
    title: "Fill-ins wait for spare time",
    summary:
      "Small, low-value tweaks (a new colour, an extra column nobody will use much) are harmless alone, but a quarter of them crowds out the work that matters.",
    defend: "Keep fill-ins on a list for quiet days; don't let them take a sprint.",
  },
  "ve-money-pit": {
    game: "value-effort",
    title: "Say no to money pits",
    summary:
      "Big projects with no decision, saving or risk attached eat months and deliver little. They often come with an impressive name.",
    defend: "Ask what changes if it's built. If the answer is vague, say no, or shrink it to a small test.",
  },
  "ve-real-value": {
    game: "value-effort",
    title: "Value isn't who asked",
    summary:
      "A request from the CEO, or one with 'AI' in it, isn't automatically valuable; a dull fix for the finance team can be worth more than any dashboard. Value is a decision changed, hours saved or a risk removed.",
    defend: "Judge value by what changes and for how many people, not by the requester's title or the technology.",
  },
};

export const SCENARIOS = [
  {
    id: "finance-team",
    who: "Data team, finance requests",
    task: "Finance sent their wish list for the quarter. Sort each request.",
    items: [
      { name: "A 3D animated board report", detail: "Same numbers as the current report · about six weeks", right: [3], why: "Six weeks for the same numbers in a different shape. No decision changes: a money pit.", lesson: "ve-money-pit" },
      { name: "Automate the month-end bank reconciliation", detail: "Saves two people two days every month · about a week of work", right: [0], why: "Four person-days saved every month for a week's effort pays back in about two months.", lesson: "ve-quick-win" },
      { name: "Change the dashboard's colours to the new brand", detail: "Nobody reads it differently · half a day", right: [2], why: "Harmless and quick, but nothing changes for anyone. A fill-in for a quiet afternoon.", lesson: "ve-fill-in" },
      { name: "Rebuild the whole finance data model", detail: "Every finance report would come from one trusted model · about four months", right: [1], why: "Very valuable and very large: a big bet. Do it in slices (start with revenue), not as one four-month project.", lesson: "ve-big-bet" },
    ],
    lesson: "ve-quick-win",
  },
  {
    id: "ceo-asks",
    who: "Data team, a mixed list",
    task: "Requests from across the company. Some come from very senior people.",
    items: [
      { name: "CEO: a real-time wall screen of website visitors", detail: "Looks impressive; nobody has said what they'd do with it · three weeks", right: [3], why: "A senior requester doesn't make it valuable. Three weeks for a screen that changes no decision is a money pit; ask the CEO what question it should answer.", lesson: "ve-real-value" },
      { name: "Warehouse: fix the stock report that double-counts returns", detail: "Buyers over-order because of it · two days", right: [0], why: "Two days to stop over-ordering is about as quick a win as it gets, however junior the person who reported it.", lesson: "ve-real-value" },
      { name: "Sales: rename two columns in the sales export", detail: "Slightly clearer · an hour", right: [2], why: "Quick and slightly nicer, but changes little. A fill-in.", lesson: "ve-fill-in" },
      { name: "Customer service: predict which calls will need a callback", detail: "Could cut repeat calls by a fifth · about three months", right: [1], why: "Real value and real effort. A big bet; start with a simple rule-based version to prove it.", lesson: "ve-big-bet" },
    ],
    lesson: "ve-real-value",
  },
  {
    id: "ai-requests",
    who: "Data team, AI ideas",
    task: "After a company AI workshop, the team got five AI ideas. Sort them.",
    items: [
      { name: "A custom chatbot trained on all company documents", detail: "No specific users or questions named · about five months", right: [3], why: "Months of work, no users and no question it must answer. Start from a real problem instead.", lesson: "ve-money-pit" },
      { name: "Use the existing AI tool to draft replies to common supplier emails", detail: "Purchasing spends 6 hours a week on these · about three days to set up with review", right: [0], why: "Six hours a week saved for three days' setup, using a tool already approved: a quick win.", lesson: "ve-quick-win" },
      { name: "Classify 200,000 support tickets by topic to find the top complaints", detail: "Would steer next year's product fixes · about two months", right: [1], why: "Valuable (it decides what to fix) and sizeable. A big bet: start with a sample of 2,000.", lesson: "ve-big-bet" },
      { name: "Add an AI-generated summary sentence to a monthly report", detail: "Readers already skim the chart · a day", right: [2], why: "Quick, mildly nice, changes little. A fill-in.", lesson: "ve-fill-in" },
    ],
    lesson: "ve-money-pit",
  },
  {
    id: "data-quality",
    who: "Data team, data quality backlog",
    task: "The team collected data-quality problems. Sort the fixes.",
    items: [
      { name: "Add a check that stops the daily load if orders drop by half", detail: "Last month a half-load went unnoticed for three days · a day", right: [0], why: "One day's work stops a repeat of three days of wrong reports. Quick win.", lesson: "ve-quick-win" },
      { name: "Clean every historical address since 2010", detail: "Nobody uses addresses older than two years · about two months", right: [3], why: "Two months on data nobody uses. Clean the last two years if anything.", lesson: "ve-money-pit" },
      { name: "Build one trusted customer table to replace five copies", detail: "Five teams count customers differently · about ten weeks", right: [1], why: "It ends five different customer counts, and takes real time. A big bet worth slicing (start with the one finance and sales both use).", lesson: "ve-big-bet" },
      { name: "Standardise date formats in one rarely used export", detail: "Used once a quarter by one person · two hours", right: [2], why: "Small effort, small value: a fill-in.", lesson: "ve-fill-in" },
    ],
    lesson: "ve-big-bet",
  },
  {
    id: "marketing",
    who: "Data team, marketing requests",
    task: "Marketing's list for next quarter.",
    items: [
      { name: "Stop sending promotions to customers who unsubscribed", detail: "A sync bug sends them anyway; it's a legal risk · two days", right: [0], why: "A legal risk removed in two days. Risk counts as value: quick win.", lesson: "ve-real-value" },
      { name: "A marketing mix model across all channels", detail: "Would guide the RM 2m yearly budget · about three months", right: [1], why: "Guiding RM 2m of spending is valuable, and it's a lot of work: a big bet. Begin with the two biggest channels.", lesson: "ve-big-bet" },
      { name: "A dashboard of every social post's likes, by hour", detail: "Nobody decides anything by hour · three weeks", right: [3], why: "Three weeks of work with no decision attached.", lesson: "ve-money-pit" },
      { name: "Add the campaign name to the weekly email report", detail: "Saves a lookup now and then · an hour", right: [2, 0], why: "An hour's work for a small convenience: a fill-in (a quick win if people look it up often).", lesson: "ve-fill-in" },
    ],
    lesson: "ve-money-pit",
  },
  {
    id: "ops",
    who: "Data team, operations",
    task: "Operations' requests, with the team's estimates.",
    items: [
      { name: "Show today's late installations on the morning dashboard", detail: "Supervisors call customers before they complain · two days", right: [0], why: "A daily decision (whom to call) for two days' work.", lesson: "ve-quick-win" },
      { name: "Route optimisation for 40 installation vans", detail: "Could save 10% of driving time · about four months", right: [1], why: "Real savings on a big cost, and a big build. Big bet: try it on one region first.", lesson: "ve-big-bet" },
      { name: "A digital twin of the entire factory", detail: "No question named yet · about a year", right: [3], why: "A year of work with no question to answer. Shrink it to the one bottleneck people actually worry about.", lesson: "ve-money-pit" },
      { name: "Rename 'job_cd' to 'Job code' in the installers' app", detail: "Installers already know what it means · an hour", right: [2], why: "Tidy but changes nothing much. Fill-in.", lesson: "ve-fill-in" },
    ],
    lesson: "ve-big-bet",
  },
  {
    id: "hr",
    who: "Data team, HR requests",
    task: "HR's list for the data team.",
    items: [
      { name: "Remove salary columns from the company-wide headcount report", detail: "Everyone can currently see salaries · an hour", right: [0], why: "A privacy exposure fixed in an hour. Quick win, and do it today.", lesson: "ve-real-value" },
      { name: "Predict which staff will resign next year", detail: "Accuracy unknown, managers unsure how they'd use it · about three months", right: [3], why: "Months of work, a sensitive use and no agreed action. A money pit until HR can say what they'd do with it.", lesson: "ve-money-pit" },
      { name: "Automate the monthly headcount pack", detail: "Takes an HR analyst 3 days a month · two weeks", right: [0, 1], why: "36 days a year saved for two weeks' work is strong value at modest effort: a quick win (a small big bet at worst).", lesson: "ve-quick-win" },
      { name: "Add staff birthdays to the HR dashboard", detail: "Nice to have · half a day", right: [2], why: "Quick and pleasant, low value. Fill-in.", lesson: "ve-fill-in" },
    ],
    lesson: "ve-real-value",
  },
  {
    id: "platform",
    who: "Data team, platform work",
    task: "The engineers' own list.",
    items: [
      { name: "Turn on alerts when a pipeline fails", detail: "Failures are found by users a day later · a day", right: [0], why: "A day's work means problems are found in minutes, not by users a day later.", lesson: "ve-quick-win" },
      { name: "Rewrite all pipelines in a newer language 'because it's nicer'", detail: "Pipelines work today · about five months", right: [3], why: "Five months to end up where you started. Rewrite only what's broken or blocking.", lesson: "ve-money-pit" },
      { name: "Move the warehouse off the server that's out of support next year", detail: "Security risk after end of support · about three months", right: [1], why: "A real risk with a deadline and real effort. A big bet; plan it now.", lesson: "ve-big-bet" },
      { name: "Tidy the team's wiki homepage", detail: "Slightly easier to find links · two hours", right: [2], why: "A fill-in for a quiet afternoon.", lesson: "ve-fill-in" },
    ],
    lesson: "ve-money-pit",
  },
];
