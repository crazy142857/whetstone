// Star Schema Builder scoring and deals. Pure. Nothing starts placed.
import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const UNPLACED = -1;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const choicesOf = (s) => [...s.tables, "Leave out"];
export const startPlaces = (s) => s.cols.map(() => UNPLACED);
export const rightPlaces = (s) => s.cols.map((c) => c[2][0]);

export function scoreStar(s, places) {
  const marks = s.cols.map((c, i) => c[2].includes(places[i]));
  const points = Math.round((100 * marks.filter(Boolean).length) / marks.length);
  const answered = s.questions.map((q) => q.needs.every((i) => marks[i]));
  const verdict = points === 100 ? "Every question answered" : answered.some(Boolean) ? "Some questions come out wrong" : "The model can't answer them";
  return { points, verdict, marks, answered };
}

export const dealStar = (seed) => dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "star-builder" });
