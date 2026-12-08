// Practice mode for Guess the Correlation+: every round is one kind, a
// fixed number of rounds, no lives. Practice games are saved apart from
// the main game ("correlation-practice"), so they don't change the best
// score, the stats by round type, or a learning path.

import { TRAP_KINDS, KIND_LABELS } from "./rounds.js";

export const PRACTICE_ROUNDS = 10;
export const PRACTICE_KINDS = [...TRAP_KINDS, "plain"];
export const PRACTICE_SLUG = "correlation-practice";

export const PRACTICE_BLURBS = {
  outlier: "One point far from the rest, making or hiding a trend.",
  simpson: "Groups that each trend one way, pooled into the opposite.",
  curve: "A strong pattern that isn't a straight line, so r undersells it.",
  spurious: "Two things that both rose over time, and nothing more.",
  plain: "No tricks: just calibrate your eye.",
};

export function practiceKind(param) {
  return PRACTICE_KINDS.includes(param) ? param : null;
}

export const practiceLabel = (kind) => KIND_LABELS[kind];
