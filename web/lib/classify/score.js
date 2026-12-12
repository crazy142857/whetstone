// Classify It scoring and deals. Pure.
//  - Each file is worth an equal share of 100.
//  - The right label earns the full share; one level too high earns half
//    (safe, but it gets in people's way); too low, or two levels too high,
//    earns nothing.
import { SCENARIOS, LEVELS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const dealClassify = (seed) => dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "classify-it" });
export const rightLabels = (s) => s.docs.map((d) => d.level);

export function markOf(right, chosen) {
  if (chosen === right) return 1;
  if (chosen === right + 1) return 0.5;
  return 0;
}

export function scoreClassify(s, labels) {
  const marks = s.docs.map((d, i) => markOf(d.level, labels[i]));
  const under = s.docs.filter((d, i) => labels[i] < d.level).length;
  const over = s.docs.filter((d, i) => labels[i] > d.level).length;
  const points = Math.round((100 * marks.reduce((a, b) => a + b, 0)) / s.docs.length);
  let verdict;
  if (points === 100) verdict = "Every file labelled right";
  else if (under) verdict = under > 1 ? `${under} files left too open` : "A file left too open";
  else verdict = over > 1 ? `${over} files locked too tight` : "A file locked too tight";
  return { points, marks, under, over, verdict };
}

export { LEVELS };
