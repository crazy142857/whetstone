// Grant It scoring. Pure. Points are the share of items set to a level
// that fits the job; all right is 100.

import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const startLevels = (s) => s.items.map((x) => x.start);
export const rightLevels = (s) => s.items.map((x) => x.right[0]);

export function scoreGrant(s, levels) {
  const marks = s.items.map((x, i) => x.right.includes(levels[i]));
  const points = Math.round((100 * marks.filter(Boolean).length) / s.items.length);
  const verdict = points === 100 ? "Just right" : points >= 50 ? "Partly right" : "Not safe";
  return { points, verdict, marks };
}

export function dealGrant(seed) {
  return dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "grant" });
}
