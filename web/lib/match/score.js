// Match the Records scoring and deals. Pure.
//  - 100 points split across the round's pairs, for each one decided right.
//  - Merging two different people costs another half share: it mixes their
//    orders, consents and history, which is harder to undo than a missed
//    duplicate.
import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const SAME = 0;
export const APART = 1;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const dealMatch = (seed) => dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "match-records" });

export const rightCalls = (s) => s.pairs.map((p) => (p.same ? SAME : APART));

export function scoreMatch(s, calls) {
  const n = s.pairs.length;
  const right = s.pairs.map((p, i) => calls[i] === (p.same ? SAME : APART));
  const wrongMerges = s.pairs.filter((p, i) => !p.same && calls[i] === SAME).length;
  const missed = s.pairs.filter((p, i) => p.same && calls[i] === APART).length;
  const correct = right.filter(Boolean).length;
  const points = Math.max(0, Math.round((100 * (correct - 0.5 * wrongMerges)) / n));
  let verdict;
  if (correct === n) verdict = "Every pair right";
  else if (wrongMerges) verdict = wrongMerges > 1 ? "Different people merged" : "Two people merged into one";
  else verdict = missed > 1 ? "Duplicates left in" : "A duplicate left in";
  return { points, right, wrongMerges, missed, verdict };
}
