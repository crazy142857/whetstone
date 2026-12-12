// Build the Flow: pick how data gets in, where it's kept and how people
// get it, then check the design against the brief. Pure.
// Freshness is in minutes (how old the data can be when someone sees it);
// cost is in units of roughly RM 1,000 a month.

export const STAGES = [
  {
    id: "ingest",
    title: "Get it in",
    options: [
      { id: "manual", name: "Someone uploads a CSV each week", fresh: 10080, cost: 0, manual: true },
      { id: "nightly", name: "Nightly batch copy", fresh: 1440, cost: 1 },
      { id: "hourly", name: "Hourly batch copy", fresh: 60, cost: 2 },
      { id: "stream", name: "Stream each event as it happens", fresh: 1, cost: 4 },
    ],
  },
  {
    id: "store",
    title: "Keep it",
    options: [
      { id: "sheet", name: "Spreadsheet on a shared drive", cost: 0, open: true, small: true },
      { id: "lake", name: "Raw files in cloud storage", cost: 1, raw: true },
      { id: "warehouse", name: "Data warehouse", cost: 2 },
    ],
  },
  {
    id: "serve",
    title: "Get it to people",
    options: [
      { id: "email", name: "Emailed spreadsheet", cost: 0, open: true, kind: "report", needs: ["sheet", "warehouse"] },
      { id: "prod", name: "Reports query the live system directly", cost: 0, prod: true, kind: "report", bypass: true },
      { id: "dashboard", name: "Dashboard on the warehouse", cost: 1, kind: "report", needs: ["warehouse"] },
      { id: "alert", name: "Automatic alert when a threshold is hit", cost: 1, kind: "alert", needs: ["warehouse", "lake"] },
    ],
  },
];

export const optionOf = (stage, i) => STAGES[stage].options[i];

// The checks a brief cares about, each { id, label, pass, why }.
export function checkFlow(brief, picks) {
  const [ing, sto, ser] = picks.map((p, i) => optionOf(i, p));
  const cost = ing.cost + sto.cost + ser.cost;
  const fresh = ser.bypass ? 0 : ing.fresh;
  const all = [ing, sto, ser];
  const checks = [
    { id: "fresh", label: `Fresh enough (needed within ${minutes(brief.fresh)})`, pass: fresh <= brief.fresh, why: `This design shows data up to ${minutes(fresh || 1)} old.` },
    { id: "budget", label: `Within budget (${brief.budget} units a month)`, pass: cost <= brief.budget, why: `This design costs ${cost} unit${cost === 1 ? "" : "s"} a month.` },
    { id: "kind", label: brief.kind === "alert" ? "Someone is alerted without having to look" : "People can browse the figures", pass: ser.kind === brief.kind, why: brief.kind === "alert" ? "Nobody watches a report every five minutes; an alert goes to them." : "An alert only fires on a threshold; this team needs to look through the numbers." },
    { id: "fits", label: "The parts fit together", pass: !ser.needs || ser.needs.includes(sto.id), why: ser.needs ? `${ser.name} needs ${ser.needs.map((n) => STAGES[1].options.find((o) => o.id === n).name.toLowerCase()).join(" or ")} underneath.` : "Nothing special needed underneath." },
  ];
  if (brief.secure) checks.push({ id: "secure", label: "Only the right people can see it", pass: !all.some((o) => o.open), why: "Spreadsheets on a drive and emailed files can be forwarded to anyone; access can't be taken back." });
  if (brief.protectProd) checks.push({ id: "prod", label: "The live system isn't slowed down", pass: !ser.prod, why: "Reports on the live system compete with the people and customers using it for the same database." });
  if (brief.big) checks.push({ id: "big", label: `Handles the volume (${brief.big})`, pass: !sto.small, why: "A spreadsheet stops coping long before millions of rows." });
  if (brief.noManual) checks.push({ id: "manual", label: "Runs without someone remembering to do it", pass: !ing.manual, why: "A weekly upload stops the week that person is on leave." });
  return { checks, cost, fresh };
}

const minutes = (m) => (m >= 1440 ? `${Math.round(m / 1440)} day${m >= 2880 ? "s" : ""}` : m >= 60 ? `${Math.round(m / 60)} hour${m >= 120 ? "s" : ""}` : `${m} minute${m === 1 ? "" : "s"}`);

export function scoreFlow(brief, picks) {
  const { checks, cost, fresh } = checkFlow(brief, picks);
  const passed = checks.filter((c) => c.pass).length;
  const points = Math.round((100 * passed) / checks.length);
  const failed = checks.filter((c) => !c.pass).map((c) => c.id);
  const verdict = points === 100 ? "Meets the brief" : failed.includes("budget") && failed.length === 1 ? "Works, but over budget" : "Doesn't meet the brief";
  return { points, verdict, checks, cost, fresh };
}

// Every combination, cheapest passing design first (null if none passes).
export function allPicks() {
  const out = [];
  for (let a = 0; a < STAGES[0].options.length; a++)
    for (let b = 0; b < STAGES[1].options.length; b++) for (let c = 0; c < STAGES[2].options.length; c++) out.push([a, b, c]);
  return out;
}
export function bestFlow(brief) {
  const ok = allPicks()
    .map((p) => ({ p, r: scoreFlow(brief, p) }))
    .filter((x) => x.r.points === 100)
    .sort((x, y) => x.r.cost - y.r.cost || y.r.fresh - x.r.fresh);
  return ok.length ? ok[0].p : null;
}
