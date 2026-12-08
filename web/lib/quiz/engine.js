// The quiz engine behind most pillar games: a situation from work, a
// question, three or four options, one right (or none, when the game has a
// `noneLabel` such as "Nothing wrong: ship it"). Pure and seeded like the
// other deck games, so challenge links and the daily puzzle work the same.

import { dealDeck } from "../security/deck.js";

export const NONE_CHOICE = -1;

export function answerOf(scenario) {
  const i = scenario.options.findIndex((o) => o.right);
  return i === -1 ? NONE_CHOICE : i;
}

export function scoreQuiz(scenario, choice) {
  const answer = answerOf(scenario);
  const right = choice === answer;
  let verdict;
  if (right) verdict = answer === NONE_CHOICE ? "Right: nothing wrong" : "Right call";
  else if (choice === NONE_CHOICE) verdict = "Missed it";
  else if (answer === NONE_CHOICE) verdict = "Too suspicious";
  else verdict = "Not quite";
  return { points: right ? 100 : 0, choice, answer, verdict };
}

// A deal for one quiz game. Games with a "nothing wrong" option get at
// least one such round, so it's a real answer.
export function dealQuiz(game, seed) {
  const byId = Object.fromEntries(game.scenarios.map((s) => [s.id, s]));
  return dealDeck(seed, game.scenarios, {
    salt: game.slug,
    accept: (deck) => !game.noneLabel || deck.some((id) => answerOf(byId[id]) === NONE_CHOICE),
  });
}
