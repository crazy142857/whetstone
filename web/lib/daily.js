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
};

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

// The day's rounds as keys, games in a shuffled order. Two games sit out
// each day, and the AI and data games are mixed: at least one of each.
export function dailyDeck(date) {
  const rng = makeRng(`daily:${date}`);
  const games = Object.keys(DAILY_POOL);
  const isData = (g) => g === "spin" || g === "charts";
  let picked = rng.shuffle(games).slice(0, DAILY_ROUNDS);
  for (let tries = 0; tries < 50 && !(picked.some(isData) && picked.some((g) => !isData(g))); tries++) {
    picked = rng.shuffle(games).slice(0, DAILY_ROUNDS);
  }
  return picked.map((g) => roundKey(g, rng.pick(DAILY_POOL[g]).id));
}

export function dailyItem(key) {
  const { game, id } = parseRoundKey(key);
  const s = (DAILY_POOL[game] || []).find((x) => x.id === id);
  return s ? { ...s, id: key, game } : null;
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
