// Dashboard Declutter scoring and deals. Pure. Every tile starts kept.
import { SCENARIOS, KEEP } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const startChoices = (s) => s.tiles.map(() => KEEP);
export const rightChoices = (s) => s.tiles.map((x) => x.right);

export function scoreDeclutter(s, choices) {
  const marks = s.tiles.map((x, i) => choices[i] === x.right);
  const points = Math.round((100 * marks.filter(Boolean).length) / marks.length);
  const lostKey = s.tiles.some((x, i) => x.right === KEEP && choices[i] !== KEEP);
  const verdict = points === 100 ? "Clear at a glance" : lostKey ? "Cut too much" : "Still cluttered";
  return { points, verdict, marks };
}

export const dealDeclutter = (seed) => dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "declutter" });
