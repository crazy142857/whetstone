// Feature or Leak scoring and deals. Pure. Points are the share of columns
// decided right; all right is 100. The draft starts with every column in.
import { SCENARIOS, USE } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const startChoices = (s) => s.features.map(() => USE);
export const rightChoices = (s) => s.features.map((x) => x.right);

export function scoreFeatures(s, choices) {
  const marks = s.features.map((x, i) => choices[i] === x.right);
  const points = Math.round((100 * marks.filter(Boolean).length) / marks.length);
  const leaked = s.features.filter((x, i) => x.right !== USE && choices[i] === USE).length;
  const verdict = points === 100 ? "Clean model" : leaked ? "Something leaked in" : "Too cautious";
  return { points, verdict, marks, leaked };
}

export const dealFeatures = (seed) => dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "feature-or-leak" });
