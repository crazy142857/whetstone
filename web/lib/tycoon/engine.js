// Pipeline Tycoon: a nightly pipeline, a build budget and last month's
// incidents. Buy the safeguards, then run a week. Pure.

export const SAFEGUARDS = {
  dedupe: { name: "Skip a file that was already loaded", cost: 2, handles: ["dup-file"], lesson: "pt-rerun" },
  replace: { name: "Load each day by replacing that day's rows (safe to rerun)", cost: 3, handles: ["dup-file", "rerun"], lesson: "pt-rerun" },
  schema: { name: "Stop and alert if the columns aren't the expected ones", cost: 2, handles: ["renamed-col", "new-col"], lesson: "pt-schema" },
  retry: { name: "Wait and retry when the file is late or the source is down", cost: 1, handles: ["late-file", "source-down"], lesson: "pt-retry" },
  quarantine: { name: "Set aside rows with blank or impossible amounts", cost: 2, handles: ["blank-amounts", "negative-qty"], lesson: "pt-quarantine" },
  volume: { name: "Alert when the row count is far from usual", cost: 1, handles: ["half-file", "empty-file"], lesson: "pt-volume" },
  currency: { name: "Check currency codes against the allowed list", cost: 1, handles: ["currency"], lesson: "pt-quarantine" },
  cpu: { name: "Live dashboard of the server's CPU", cost: 3, handles: [], lesson: null },
  bigger: { name: "A bigger server", cost: 3, handles: ["slow"], lesson: null },
};

export const EVENTS = {
  normal: { text: "A normal night", bad: "" },
  "dup-file": { text: "The supplier sent yesterday's file again", bad: "Yesterday's sales were counted twice" },
  rerun: { text: "An engineer reran Tuesday's load after a fix", bad: "Tuesday's rows were loaded twice" },
  "renamed-col": { text: "The source renamed 'amount' to 'amount_myr'", bad: "Every amount loaded as blank; the report showed zero sales" },
  "new-col": { text: "The source added a column in the middle", bad: "Columns shifted: prices landed in the quantity column" },
  "late-file": { text: "The file arrived 40 minutes late", bad: "The load ran on nothing; the morning report was empty" },
  "source-down": { text: "The source system was down for maintenance at 1am", bad: "The load failed and nobody noticed until 10am" },
  "blank-amounts": { text: "200 rows came with a blank amount", bad: "Blank amounts were read as zero; average order value dropped" },
  "negative-qty": { text: "A few rows had a quantity of -500", bad: "Stock looked 500 units higher than it was" },
  "half-file": { text: "Only half the file arrived (a transfer was cut off)", bad: "The report showed half the day's sales, with no warning" },
  "empty-file": { text: "An empty file arrived", bad: "The day loaded as zero sales" },
  currency: { text: "A new branch sent prices in SGD, marked 'SG$'", bad: "SGD prices were added to ringgit totals" },
  slow: { text: "Month-end volume made the load take three hours", bad: "The report was ready at 9:30 instead of 7:00" },
};

export const nightOf = (event, bought) => {
  if (event === "normal") return { good: true, result: "Ran fine" };
  const by = bought.find((id) => SAFEGUARDS[id].handles.includes(event));
  return by ? { good: true, result: `Caught by: ${SAFEGUARDS[by].name.toLowerCase()}` } : { good: false, result: EVENTS[event].bad };
};

export const costOf = (bought) => bought.reduce((s, id) => s + SAFEGUARDS[id].cost, 0);

export function runWeek(s, bought) {
  return s.week.map((e, i) => ({ day: i, event: e, ...nightOf(e, bought) }));
}

export function scoreTycoon(s, bought) {
  const nights = runWeek(s, bought);
  const over = costOf(bought) > s.budget;
  const good = nights.filter((n) => n.good).length;
  const points = over ? 0 : Math.round((100 * good) / nights.length);
  const verdict = over ? "Over budget: not built" : points === 100 ? "A quiet week" : good >= nights.length - 1 ? "One bad morning" : "A rough week";
  return { points, verdict, nights, cost: costOf(bought), over };
}

// Cheapest set of the offered safeguards that gets a perfect week.
export function bestSet(s) {
  let best = null;
  const n = s.offered.length;
  for (let mask = 0; mask < 1 << n; mask++) {
    const set = s.offered.filter((_, i) => mask & (1 << i));
    const r = scoreTycoon(s, set);
    if (r.points === 100 && (!best || r.cost < best.cost || (r.cost === best.cost && set.length < best.set.length))) best = { set, cost: r.cost };
  }
  return best && best.set;
}

// Last month's incident log: how often each kind of event happened, in
// the same proportions as the week (so the week is predictable).
export function incidentLog(s) {
  const counts = {};
  for (const e of s.week) if (e !== "normal") counts[e] = (counts[e] || 0) + 1;
  return Object.entries(counts).map(([e, n]) => ({ event: e, text: EVENTS[e].text, times: n * 4 }));
}
