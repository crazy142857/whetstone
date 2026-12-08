// Redraw It engine. Pure. A round's chart is its base spec with each
// control's chosen option patched on, in order. Only controls where some
// option is wrong are scored; "either is fine" controls are there to teach
// what not to change.

import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export const startChoices = (s) => s.controls.map((c) => c.start);
export const rightChoices = (s) => s.controls.map((c) => c.right[0]);

export function specFor(s, choices) {
  return s.controls.reduce((spec, c, i) => ({ ...spec, ...c.options[choices[i]].patch }), { ...s.base, title: s.title });
}

export const isScored = (c) => c.right.length < c.options.length;

export function scoreRedraw(s, choices) {
  const marks = s.controls.map((c, i) => c.right.includes(choices[i]));
  const scored = s.controls.map((c, i) => i).filter((i) => isScored(s.controls[i]));
  const good = scored.filter((i) => marks[i]).length;
  const points = Math.round((100 * good) / scored.length);
  const verdict = points === 100 ? "Fair and clear" : points > 0 ? "Partly fixed" : "Still misleading";
  return { points, verdict, marks };
}

export function dealRedraw(seed) {
  return dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "redraw" });
}
