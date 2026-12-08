// Cost Dial engine. Pure. Cases are generated from the scenario's id, so
// the chart is the same for everyone and every replay. Thresholds are whole
// percentages, 0 to 100: a case is flagged when round(score*100) >= t, so
// t = 0 flags everything and t = 100 nothing (scores stop at 0.99).

import { makeRng } from "../rng.js";
import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
const clamp = (x) => Math.min(99, Math.max(0, Math.round(x * 100)));

const cache = new Map();
// [{ score: 0..99, positive: boolean }]
export function casesFor(s) {
  if (cache.has(s.id)) return cache.get(s.id);
  const rng = makeRng(`cost-dial:${s.id}`);
  const pos = Math.round(s.n * s.rate);
  const out = [];
  for (let i = 0; i < s.n; i++) {
    const positive = i < pos;
    const mean = 0.5 + (positive ? 1 : -1) * (s.sep / 2);
    out.push({ score: clamp(mean + 0.15 * rng.normal()), positive });
  }
  cache.set(s.id, out);
  return out;
}

export function confusion(cases, t) {
  const c = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (const x of cases) {
    const flagged = x.score >= t;
    if (x.positive) flagged ? c.tp++ : c.fn++;
    else flagged ? c.fp++ : c.tn++;
  }
  return c;
}

export const costOf = (s, c) => c.fp * s.costFP + c.fn * s.costFN;

// Cost at every threshold, plus the best and worst.
export function costCurve(s) {
  const cases = casesFor(s);
  const curve = Array.from({ length: 101 }, (_, t) => costOf(s, confusion(cases, t)));
  const best = Math.min(...curve);
  const worst = Math.max(...curve);
  const bestT = curve.indexOf(best);
  return { curve, best, worst, bestT };
}

// 100 within 10% of the best cost, then down in a straight line to 0 at
// twice the best cost.
export function scoreDial(s, t) {
  const { curve, best, bestT } = costCurve(s);
  const cost = curve[t];
  const excess = best === 0 ? (cost === 0 ? 0 : 1) : (cost - best) / best;
  const points = excess <= 0.1 ? 100 : Math.max(0, Math.round(100 * (1 - (excess - 0.1) / 0.9)));
  const verdict = points === 100 ? "Spot on" : points >= 60 ? "Close" : points > 0 ? "Costly" : "Way off";
  return { points, verdict, cost, best, bestT, confusion: confusion(casesFor(s), t), bestConfusion: confusion(casesFor(s), bestT) };
}

export function dealDial(seed) {
  return dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "cost-dial" });
}

// Counts per score band, for the chart: 20 bands of 5 points.
export function histogram(s, bands = 20) {
  const size = 100 / bands;
  const pos = Array(bands).fill(0);
  const neg = Array(bands).fill(0);
  for (const x of casesFor(s)) {
    const b = Math.min(bands - 1, Math.floor(x.score / size));
    (x.positive ? pos : neg)[b]++;
  }
  return { pos, neg, size };
}
