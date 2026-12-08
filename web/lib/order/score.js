// Pipeline Order scoring. Pure. An order is a list of step ids; points are
// the share of a round's rules (a before b) it keeps.

import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export function scoreOrder(s, order) {
  const pos = Object.fromEntries(order.map((id, i) => [id, i]));
  const kept = s.rules.map(([a, b]) => pos[a] < pos[b]);
  const points = Math.round((100 * kept.filter(Boolean).length) / s.rules.length);
  const verdict = points === 100 ? "Safe order" : points >= 50 ? "Some steps out of order" : "This would break";
  return { points, verdict, kept };
}

// An order that keeps every rule: steps sorted so each rule's a comes
// before its b, keeping the listed order otherwise (a topological sort).
export function safeOrder(s) {
  const ids = s.steps.map((x) => x.id);
  const out = [];
  const left = new Set(ids);
  while (left.size) {
    const next = ids.find((id) => left.has(id) && !s.rules.some(([a, b]) => b === id && left.has(a)));
    if (!next) throw new Error(`${s.id}: rules form a loop`);
    out.push(next);
    left.delete(next);
  }
  return out;
}

export const move = (order, i, d) => {
  const j = i + d;
  if (j < 0 || j >= order.length) return order;
  const out = [...order];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
};

export function dealOrder(seed) {
  return dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "pipeline-order" });
}
