// Value or Effort scoring. Pure. Points are the share of requests put in a
// box that fits; all right is 100. Nothing starts sorted.

import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const rightBoxes = (s) => s.items.map((x) => x.right[0]);

export function scoreBoxes(s, boxes) {
  const marks = s.items.map((x, i) => x.right.includes(boxes[i]));
  const points = Math.round((100 * marks.filter(Boolean).length) / s.items.length);
  const verdict = points === 100 ? "Well sorted" : points >= 50 ? "Partly right" : "Rethink the list";
  return { points, verdict, marks };
}

export function dealBoxes(seed) {
  return dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "value-effort" });
}
