// Chart Crimes scoring and dealing. Pure. Same shape as Stat or Spin: 100
// for the right reading, 0 otherwise; HONEST_CHOICE means "it's fair".

import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const HONEST_CHOICE = -1;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export function answerOf(scenario) {
  const i = scenario.options.findIndex((o) => o.right);
  return i === -1 ? HONEST_CHOICE : i;
}

export function scoreChart(scenario, choice) {
  const answer = answerOf(scenario);
  const right = choice === answer;
  let verdict;
  if (right) verdict = answer === HONEST_CHOICE ? "Right: it's fair" : "Caught it";
  else if (choice === HONEST_CHOICE) verdict = "Fooled";
  else if (answer === HONEST_CHOICE) verdict = "Too suspicious";
  else verdict = "Not quite";
  return { points: right ? 100 : 0, choice, answer, verdict };
}

export function dealCharts(seed) {
  return dealDeck(seed, SCENARIOS, {
    salt: "charts",
    accept: (deck) => deck.some((id) => answerOf(byId[id]) === HONEST_CHOICE),
  });
}
