// Practice mode for Guess the Correlation+: every round is one kind, a
// fixed number of rounds, no lives. Practice games are saved apart from
// the main game ("correlation-practice"), so they don't change the best
// score, the stats by round type, or a learning path.

import { TRAP_KINDS, MORE_TRAP_KINDS, KIND_LABELS, makeRound } from "./rounds.js";
import { makeRng } from "../rng.js";

export const PRACTICE_ROUNDS = 10;
// "mixed" deals every trap, old and new, in a shuffled order.
export const PRACTICE_KINDS = [...TRAP_KINDS, "plain", ...MORE_TRAP_KINDS, "mixed"];
export const MORE_TRAPS = [...MORE_TRAP_KINDS, "mixed"];
export const PRACTICE_SLUG = "correlation-practice";

export const PRACTICE_BLURBS = {
  outlier: "One point far from the rest, making or hiding a trend.",
  simpson: "Groups that each trend one way, pooled into the opposite.",
  curve: "A strong pattern that isn't a straight line, so r undersells it.",
  spurious: "Two things that both rose over time, and nothing more.",
  plain: "No tricks: just calibrate your eye.",
  range: "Only the people who passed a cut-off, so the trend looks weaker than it is.",
  fan: "One trend, but the spread widens as x grows.",
  clusters: "Two groups with no trend inside either, set apart.",
  lookalike: "Very different pictures that share exactly the same r.",
  mixed: "Every trap, old and new, in a shuffled order.",
};

// Kind of practice round `index` (1-based) for "mixed": all eight traps
// from a shuffled bag, each once before any repeats.
export function mixedKind(seed, index) {
  const rng = makeRng(`${seed}:mixed`);
  const all = [...TRAP_KINDS, ...MORE_TRAP_KINDS];
  let bag = [];
  let kind = null;
  for (let i = 1; i <= index; i++) {
    if (bag.length === 0) bag = rng.shuffle(all);
    kind = bag.pop();
  }
  return kind;
}

export const practiceRound = (seed, index, practice) =>
  makeRound(seed, index, practice === "mixed" ? mixedKind(seed, index) : practice);

export function practiceKind(param) {
  return PRACTICE_KINDS.includes(param) ? param : null;
}

export const practiceLabel = (kind) => KIND_LABELS[kind];
