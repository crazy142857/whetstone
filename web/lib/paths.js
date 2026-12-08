// Learning paths: ordered games with a bar to clear in each, built on the
// per-device history (lib/client/history.js). Pure: progress is computed
// from the saved game records, nothing new is stored, so a path lights up
// for games played before paths existed.
//
// Step kinds:
//   score    - a finished game scoring at least `min`
//   levels   - Crack the Codename: at least `min` different levels cracked
//   accuracy - Guess the Correlation+: a game of at least `rounds` rounds
//              with an average miss of at most `maxError`
//   days     - the daily puzzle on at least `min` different days

export const PATHS = [
  {
    id: "ai-safety",
    title: "Using AI safely at work",
    blurb:
      "What an AI assistant reads, what you paste into it, what you let it do and install, and when to check its answers. For anyone who uses AI tools at work.",
    minutes: 60,
    steps: [
      { game: "injection", kind: "score", min: 600, goal: "Score 600 or more in Spot the Injection" },
      { game: "leak", kind: "score", min: 600, goal: "Score 600 or more in Leak Check" },
      { game: "hallucination", kind: "score", min: 600, goal: "Score 600 or more in Hallucination Hunt" },
      { game: "gatekeeper", kind: "score", min: 600, goal: "Score 600 or more in Gatekeeper" },
      { game: "install", kind: "score", min: 600, goal: "Score 600 or more in Install or Not" },
      { game: "codename", kind: "levels", min: 4, goal: "Crack 4 of the 6 levels of Crack the Codename" },
    ],
  },
  {
    id: "reading-data",
    title: "Reading data honestly",
    blurb:
      "The traps hiding in everyday numbers and charts: base rates, missing denominators, cut axes, convenient windows, and what a correlation can and can't tell you. For anyone who reads a dashboard.",
    minutes: 40,
    steps: [
      { game: "spin", kind: "score", min: 600, goal: "Score 600 or more in Stat or Spin" },
      { game: "charts", kind: "score", min: 600, goal: "Score 600 or more in Chart Crimes" },
      { game: "redraw", kind: "score", min: 400, goal: "Score 400 or more in Redraw It" },
      { game: "correlation", kind: "accuracy", rounds: 8, maxError: 0.15, goal: "Play 8 or more rounds of Guess the Correlation+ in one game, missing by 0.15 or less on average" },
    ],
  },
  {
    id: "data-foundations",
    title: "Building data people trust",
    blurb:
      "Owners and definitions, clean data, tables with the right shape, pipelines that survive reruns and late files, and where it all should live. For analysts and anyone who builds reports or pipelines.",
    minutes: 60,
    steps: [
      { game: "governance", kind: "score", min: 600, goal: "Score 600 or more in Who Decides?" },
      { game: "dirty-data", kind: "score", min: 600, goal: "Score 600 or more in Dirty Data" },
      { game: "bad-rows", kind: "score", min: 600, goal: "Score 600 or more in Bad Rows" },
      { game: "build-query", kind: "score", min: 400, goal: "Score 400 or more in Build the Query" },
      { game: "grain", kind: "score", min: 600, goal: "Score 600 or more in Mind the Grain" },
      { game: "pipeline", kind: "score", min: 600, goal: "Score 600 or more in Pipeline Rescue" },
      { game: "pipeline-order", kind: "score", min: 450, goal: "Score 450 or more in Pipeline Order" },
      { game: "blueprint", kind: "score", min: 600, goal: "Score 600 or more in Blueprint" },
    ],
  },
  {
    id: "deciding-with-data",
    title: "Deciding with data",
    blurb:
      "Picking data work worth doing, metrics that drive the right behaviour, experiments you can trust, and charts that answer the question. For managers and anyone who asks for or presents numbers.",
    minutes: 50,
    steps: [
      { game: "worth-it", kind: "score", min: 600, goal: "Score 600 or more in Worth Building?" },
      { game: "kpi", kind: "score", min: 600, goal: "Score 600 or more in KPI Check" },
      { game: "ab-test", kind: "score", min: 600, goal: "Score 600 or more in A/B Test Judge" },
      { game: "pick-chart", kind: "score", min: 600, goal: "Score 600 or more in Pick the Chart" },
    ],
  },
  {
    id: "protecting-data",
    title: "Protecting data",
    blurb:
      "Access that fits the job, sharing without leaking, what never goes into an AI tool, and models that don't quietly discriminate. For anyone who handles customer or staff data.",
    minutes: 40,
    steps: [
      { game: "access", kind: "score", min: 600, goal: "Score 600 or more in Access Granted?" },
      { game: "grant", kind: "score", min: 450, goal: "Score 450 or more in Grant It" },
      { game: "leak", kind: "score", min: 600, goal: "Score 600 or more in Leak Check" },
      { game: "model-check", kind: "score", min: 600, goal: "Score 600 or more in Too Good to Be True" },
    ],
  },
  {
    id: "ml-in-practice",
    title: "Machine learning in practice",
    blurb:
      "Spotting results too good to be true, finding leaks from the future, and setting the threshold that costs the least. For analysts who build models and the managers who rely on them.",
    minutes: 45,
    steps: [
      { game: "model-check", kind: "score", min: 600, goal: "Score 600 or more in Too Good to Be True" },
      { game: "leak-hunt", kind: "score", min: 600, goal: "Score 600 or more in Leak Hunt" },
      { game: "threshold", kind: "score", min: 600, goal: "Score 600 or more in Set the Threshold" },
      { game: "cost-dial", kind: "score", min: 400, goal: "Score 400 or more in Cost Dial" },
    ],
  },
  {
    id: "daily-habit",
    title: "A week of daily puzzles",
    blurb: "Five rounds a day, mixed from every game. Small and often beats a long course once a year.",
    minutes: 15,
    steps: [{ game: "daily", kind: "days", min: 5, goal: "Finish the daily puzzle on 5 different days" }],
  },
];

export const PATH_GAMES = [...new Set(PATHS.flatMap((p) => p.steps.map((s) => s.game)))];

const time = (r) => Date.parse(r.at) || 0;

// { done, at, progress: 0..1, detail } for one step, from that game's records.
export function stepStatus(step, records = []) {
  const byTime = [...records].sort((a, b) => time(a) - time(b));
  if (step.kind === "score") {
    const hit = byTime.find((r) => (r.score || 0) >= step.min);
    const best = Math.max(0, ...records.map((r) => r.score || 0));
    return { done: Boolean(hit), at: hit?.at || null, progress: Math.min(1, best / step.min), detail: `Best ${best} of ${step.min} needed` };
  }
  if (step.kind === "levels") {
    const seen = new Set();
    let at = null;
    for (const r of byTime) {
      if (!r.level) continue;
      seen.add(r.level);
      if (!at && seen.size >= step.min) at = r.at;
    }
    return { done: Boolean(at), at, progress: Math.min(1, seen.size / step.min), detail: `${seen.size} of ${step.min} levels cracked` };
  }
  if (step.kind === "accuracy") {
    const ok = (r) => (r.rounds || 0) >= step.rounds && typeof r.avgError === "number" && r.avgError <= step.maxError;
    const hit = byTime.find(ok);
    const long = records.filter((r) => (r.rounds || 0) >= step.rounds);
    const bestErr = long.length ? Math.min(...long.map((r) => r.avgError)) : null;
    return {
      done: Boolean(hit),
      at: hit?.at || null,
      progress: hit ? 1 : bestErr === null ? 0 : Math.max(0, Math.min(0.95, step.maxError / bestErr)),
      detail: bestErr === null ? `No game of ${step.rounds}+ rounds yet` : `Best average miss ${bestErr.toFixed(2)} (need ${step.maxError.toFixed(2)})`,
    };
  }
  if (step.kind === "days") {
    const days = new Set();
    let at = null;
    for (const r of byTime) {
      if (!r.date || r.practice) continue;
      days.add(r.date);
      if (!at && days.size >= step.min) at = r.at;
    }
    return { done: Boolean(at), at, progress: Math.min(1, days.size / step.min), detail: `${days.size} of ${step.min} days` };
  }
  throw new Error(`Unknown step kind: ${step.kind}`);
}

// histories: { [game]: records[] } -> the path's steps with status, overall
// progress, and when it was completed (the moment its last step was met).
export function pathProgress(path, histories) {
  const steps = path.steps.map((s) => ({ ...s, ...stepStatus(s, histories[s.game] || []) }));
  const done = steps.every((s) => s.done);
  const completedAt = done ? steps.map((s) => s.at).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1) : null;
  return {
    steps,
    doneSteps: steps.filter((s) => s.done).length,
    progress: steps.reduce((sum, s) => sum + (s.done ? 1 : s.progress * 0.9), 0) / steps.length,
    done,
    completedAt,
  };
}

// A short reference for a certificate, the same for the same name, path
// and completion time. Not a security feature: anyone can edit their own
// browser storage. It just lets a manager match a certificate to a person.
export function certificateRef(name, pathId, completedAt) {
  let h = 2166136261;
  for (const ch of `${name.trim().toLowerCase()}|${pathId}|${completedAt}`) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `WS-${h.toString(36).toUpperCase().padStart(7, "0").slice(0, 7)}`;
}
