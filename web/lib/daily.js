// The daily puzzle: five rounds a day, one each from five of the deck
// games, the same for everyone on the same date (the date is the seed). Pure,
// so tests and the page agree. Dates are the player's local YYYY-MM-DD.

import { makeRng } from "./rng.js";
import { SCENARIOS as INJECTION } from "./injection/scenarios.js";
import { PROMPTS as LEAK } from "./leak/prompts.js";
import { SCENARIOS as GATEKEEPER } from "./gatekeeper/scenarios.js";
import { SCENARIOS as HALLUCINATION } from "./hallucination/scenarios.js";
import { SCENARIOS as INSTALL } from "./install/scenarios.js";
import { SCENARIOS as SPIN } from "./spin/scenarios.js";
import { SCENARIOS as CHARTS } from "./charts/scenarios.js";
import { SCENARIOS as ROWS } from "./rows/scenarios.js";
import { SCENARIOS as DIAL } from "./costdial/scenarios.js";
import { SCENARIOS as REDRAW } from "./redraw/scenarios.js";
import { SCENARIOS as QUERY } from "./query/scenarios.js";
import { SCENARIOS as GRANT } from "./grant/scenarios.js";
import { SCENARIOS as ORDER } from "./order/scenarios.js";
import { SCENARIOS as VALUE_EFFORT } from "./valueeffort/scenarios.js";
import { SCENARIOS as CLASSIFY_IT } from "./classify/scenarios.js";
import { SCENARIOS as MATCH_RECORDS } from "./match/scenarios.js";
import { SCENARIOS as PIPELINE_TYCOON } from "./tycoon/scenarios.js";
import { SCENARIOS as BUILD_THE_FLOW } from "./flow/scenarios.js";
import { SCENARIOS as STAR_BUILDER } from "./starbuild/scenarios.js";
import { SCENARIOS as AGENT_SETUP } from "./agentsetup/scenarios.js";
import { SCENARIOS as PHISHING_INBOX } from "./phish/scenarios.js";
import { SCENARIOS as DECLUTTER } from "./declutter/scenarios.js";
import { SCENARIOS as FIX_THE_RULE } from "./fixrule/scenarios.js";
import { SCENARIOS as FEATURE_OR_LEAK } from "./features/scenarios.js";
import { QUIZZES } from "./quiz/index.js";
import { pillarOfGame } from "./games.js";

export const DAILY_ROUNDS = 5;

// Game slug -> its scenarios. Order matters: it's part of the deal.
export const DAILY_POOL = {
  injection: INJECTION,
  leak: LEAK,
  gatekeeper: GATEKEEPER,
  hallucination: HALLUCINATION,
  install: INSTALL,
  spin: SPIN,
  charts: CHARTS,
  "bad-rows": ROWS,
  "cost-dial": DIAL,
  redraw: REDRAW,
  "build-query": QUERY,
  grant: GRANT,
  "pipeline-order": ORDER,
  "value-effort": VALUE_EFFORT,
  "classify-it": CLASSIFY_IT,
  "match-records": MATCH_RECORDS,
  "pipeline-tycoon": PIPELINE_TYCOON,
  "build-the-flow": BUILD_THE_FLOW,
  "star-builder": STAR_BUILDER,
  "agent-setup": AGENT_SETUP,
  "phishing-inbox": PHISHING_INBOX,
  "declutter": DECLUTTER,
  "fix-the-rule": FIX_THE_RULE,
  "feature-or-leak": FEATURE_OR_LEAK,
  ...Object.fromEntries(QUIZZES.map((q) => [q.slug, q.scenarios])),
};
const QUIZ_SLUGS = new Set(QUIZZES.map((q) => q.slug));

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function dateKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// "injection:meeting-moved" <-> { game, id }
export const roundKey = (game, id) => `${game}:${id}`;
export function parseRoundKey(key) {
  const i = key.indexOf(":");
  return { game: key.slice(0, i), id: key.slice(i + 1) };
}

// The day's rounds as keys: five games from five different pillars, one of
// them always AI security, in a shuffled order.
export function dailyDeck(date) {
  const rng = makeRng(`daily:${date}`);
  const games = rng.shuffle(Object.keys(DAILY_POOL));
  const ai = games.find((g) => pillarOfGame(g) === "ai-security");
  const picked = [ai];
  const used = new Set([pillarOfGame(ai)]);
  for (const g of games) {
    if (picked.length >= DAILY_ROUNDS) break;
    if (used.has(pillarOfGame(g))) continue;
    picked.push(g);
    used.add(pillarOfGame(g));
  }
  // Fewer pillars than rounds: fill up with other games.
  for (const g of games) if (picked.length < DAILY_ROUNDS && !picked.includes(g)) picked.push(g);
  return rng.shuffle(picked).map((g) => roundKey(g, rng.pick(DAILY_POOL[g]).id));
}

export function dailyItem(key) {
  const { game, id } = parseRoundKey(key);
  const s = (DAILY_POOL[game] || []).find((x) => x.id === id);
  if (!s) return null;
  return QUIZ_SLUGS.has(game) ? { ...s, id: key, game, quiz: game } : { ...s, id: key, game };
}

function addDays(date, n) {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

// Days in a row played, ending today (or yesterday, if today isn't played
// yet: the streak is still alive until the day ends).
export function streak(playedDates, today) {
  const set = new Set(playedDates);
  let day = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(day)) {
    n += 1;
    day = addDays(day, -1);
  }
  return n;
}

export function longestStreak(playedDates) {
  const days = [...new Set(playedDates)].sort();
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && addDays(days[i - 1], 1) === days[i] ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}
