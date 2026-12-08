// Stat or Spin scoring and dealing. Pure. One answer per round: 100 for
// the right reading, 0 otherwise. Choices are option indexes, with
// HOLDS_UP_CHOICE for "the claim holds up".

import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const HOLDS_UP_CHOICE = -1;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

// The right choice for a scenario: the option marked right, or HOLDS_UP.
export function answerOf(scenario) {
  const i = scenario.options.findIndex((o) => o.right);
  return i === -1 ? HOLDS_UP_CHOICE : i;
}

export function scoreSpin(scenario, choice) {
  const answer = answerOf(scenario);
  const right = choice === answer;
  let verdict;
  if (right) verdict = answer === HOLDS_UP_CHOICE ? "Right: it holds up" : "Spotted it";
  else if (choice === HOLDS_UP_CHOICE) verdict = "Fooled";
  else if (answer === HOLDS_UP_CHOICE) verdict = "Too suspicious";
  else verdict = "Not quite";
  return { points: right ? 100 : 0, choice, answer, verdict };
}

// At least one fair claim per game, so "it holds up" is a real option.
export function dealSpin(seed) {
  return dealDeck(seed, SCENARIOS, {
    salt: "spin",
    accept: (deck) => deck.some((id) => answerOf(byId[id]) === HOLDS_UP_CHOICE),
  });
}
