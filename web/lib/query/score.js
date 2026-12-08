// Build the Query: build a round's query from the chosen options, score it
// by its result (any query that returns the same rows is right), deal.

import { SCENARIOS, TABLES } from "./scenarios.js";
import { runQuery, sameResult } from "./engine.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const startChoices = (s) => s.slots.map((x) => x.start);

export function buildQuery(s, choices) {
  return s.slots.reduce((q, slot, i) => ({ ...q, ...slot.options[choices[i]].set }), { ...s.base });
}

export const resultFor = (s, choices) => runQuery(TABLES, buildQuery(s, choices));

export function scoreQuery(s, choices) {
  const right = sameResult(resultFor(s, choices), resultFor(s, s.answer));
  return { points: right ? 100 : 0, verdict: right ? "Right answer" : "Wrong answer", right };
}

export function dealQuery(seed) {
  return dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "build-query" });
}
