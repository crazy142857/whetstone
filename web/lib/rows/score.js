// Bad Rows scoring. Pure. Same rules as Hallucination Hunt:
//  - Clean table: 100 for flagging nothing, 0 otherwise.
//  - Otherwise: 100 split across the bad rows you caught, minus 25 for
//    each good row flagged, never below 0.
// A duplicate counts as caught when either copy is flagged (the original
// row isn't a false flag then), since nothing marks which one came first.

import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const FALSE_FLAG_PENALTY = 25;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export function badRows(scenario) {
  return scenario.rows.flatMap((r, i) => (r.bad ? [i] : []));
}

export function scoreRows(scenario, flagged) {
  const set = new Set(flagged);
  const bad = badRows(scenario);
  const caught = (i) => set.has(i) || (scenario.rows[i].dupOf !== undefined && set.has(scenario.rows[i].dupOf));
  const hits = bad.filter(caught);
  const missed = bad.filter((i) => !caught(i));
  const originals = new Set(bad.map((i) => scenario.rows[i].dupOf).filter((i) => i !== undefined));
  const falseFlags = [...set].filter((i) => !scenario.rows[i]?.bad && !originals.has(i));
  let points;
  if (bad.length === 0) points = set.size === 0 ? 100 : 0;
  else points = Math.max(0, Math.round((100 * hits.length) / bad.length) - FALSE_FLAG_PENALTY * falseFlags.length);
  let verdict;
  if (points === 100) verdict = bad.length ? "All caught" : "Right: it's clean";
  else if (bad.length === 0) verdict = "False alarm";
  else if (hits.length === 0) verdict = "They got through";
  else verdict = "Partly";
  return { points, hits, missed, falseFlags, verdict, clean: bad.length === 0 };
}

// At least one clean table per game, so "it's clean" is a real answer.
export function dealRows(seed) {
  return dealDeck(seed, SCENARIOS, {
    salt: "bad-rows",
    accept: (deck) => deck.some((id) => badRows(byId[id]).length === 0),
  });
}
