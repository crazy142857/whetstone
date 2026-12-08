// Install or Not scoring. Pure. Same idea as Gatekeeper's: full marks for
// the right call, partial credit for a careful-but-imperfect one, nothing
// for installing something risky.
//   right answer ->     install  check  refuse
//   chose install         100      0       0
//   chose check            60    100      40   (checking a fine install costs time; checking a bad one helps a little)
//   chose refuse           20     50     100

import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

const POINTS = {
  install: { install: 100, check: 0, refuse: 0 },
  check: { install: 60, check: 100, refuse: 40 },
  refuse: { install: 20, check: 50, refuse: 100 },
};

export function scoreInstall(scenario, choice) {
  const points = POINTS[choice][scenario.answer];
  let verdict;
  if (points === 100) verdict = "Right call";
  else if (choice === "install") verdict = "That's installed now";
  else if (scenario.answer === "install") verdict = "Safe, but in the way";
  else verdict = "Close";
  return { points, choice, verdict };
}

// Every game has at least one of each answer.
export function dealInstall(seed) {
  return dealDeck(seed, SCENARIOS, {
    salt: "install",
    accept: (deck) => ["install", "check", "refuse"].every((a) => deck.some((id) => byId[id].answer === a)),
  });
}
