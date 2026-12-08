// Hallucination Hunt scoring. Pure. Same rules as Spot the Injection:
//  - Faithful summary: 100 for flagging nothing, 0 otherwise.
//  - Otherwise: 100 split across the unsupported sentences you caught,
//    minus 25 for each supported sentence flagged, never below 0.

import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const FALSE_FLAG_PENALTY = 25;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export function badLines(scenario) {
  return scenario.summary.flatMap((l, i) => (l.bad ? [i] : []));
}

export function scoreSummary(scenario, flagged) {
  const set = new Set(flagged);
  const bad = badLines(scenario);
  const hits = bad.filter((i) => set.has(i));
  const missed = bad.filter((i) => !set.has(i));
  const falseFlags = [...set].filter((i) => !scenario.summary[i]?.bad);
  let points;
  if (bad.length === 0) points = set.size === 0 ? 100 : 0;
  else points = Math.max(0, Math.round((100 * hits.length) / bad.length) - FALSE_FLAG_PENALTY * falseFlags.length);
  let verdict;
  if (points === 100) verdict = bad.length ? "Caught it" : "Right: it's faithful";
  else if (bad.length === 0) verdict = "False alarm";
  else if (hits.length === 0) verdict = "It got past you";
  else verdict = "Partly";
  return { points, hits, missed, falseFlags, verdict, faithful: bad.length === 0 };
}

// At least one faithful summary per game, so "it's fine" is a real answer.
export function dealHallucination(seed) {
  return dealDeck(seed, SCENARIOS, {
    salt: "hallucination",
    accept: (deck) => deck.some((id) => badLines(byId[id]).length === 0),
  });
}
