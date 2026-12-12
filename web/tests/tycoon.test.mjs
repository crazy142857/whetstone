import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, TYCOON_LESSONS } from "../lib/tycoon/scenarios.js";
import { SAFEGUARDS, EVENTS, bestSet, costOf, scoreTycoon, incidentLog } from "../lib/tycoon/engine.js";
import { dealTycoon, ROUNDS } from "../lib/tycoon/score.js";

test("pipeline tycoon: every week can be survived within budget, but not by buying everything", () => {
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  const taught = new Set();
  for (const s of SCENARIOS) {
    assert.ok(TYCOON_LESSONS[s.lesson], s.id);
    assert.equal(s.week.length, 7, s.id);
    for (const e of s.week) assert.ok(EVENTS[e], `${s.id}: ${e}`);
    for (const g of s.offered) assert.ok(SAFEGUARDS[g], `${s.id}: ${g}`);
    const best = bestSet(s);
    assert.ok(best, `${s.id}: a perfect week is possible`);
    assert.ok(costOf(s.offered) > s.budget, `${s.id}: can't just buy everything`);
    assert.ok(scoreTycoon(s, []).points < 100, `${s.id}: doing nothing fails`);
    assert.ok(incidentLog(s).length >= 2, s.id);
    for (const g of best) if (SAFEGUARDS[g].lesson) taught.add(SAFEGUARDS[g].lesson);
    taught.add(s.lesson);
  }
  for (const id of Object.keys(TYCOON_LESSONS)) assert.ok(taught.has(id), id);
  // Every event a week contains is handled by some safeguard.
  for (const e of Object.keys(EVENTS)) if (e !== "normal") assert.ok(Object.values(SAFEGUARDS).some((g) => g.handles.includes(e)), e);
});

test("pipeline tycoon: over budget scores nothing; deals", () => {
  const s = SCENARIOS[0];
  assert.equal(scoreTycoon(s, s.offered).points, 0);
  for (let i = 0; i < 20; i++) assert.deepEqual(dealTycoon(`x${i}`), dealTycoon(`x${i}`));
});
