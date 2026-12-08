// Pipeline Order: rounds are well-formed, the shuffled start breaks rules,
// the steps' own listed order keeps them all, lessons, scoring, deals.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, ORDER_LESSONS } from "../lib/order/scenarios.js";
import { byId, scoreOrder, safeOrder, move, dealOrder, ROUNDS } from "../lib/order/score.js";

test("pipeline order: rounds are well-formed and every lesson is taught", () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  for (const s of SCENARIOS) {
    const ids = s.steps.map((x) => x.id);
    assert.ok(ORDER_LESSONS[s.lesson] && s.title && s.situation, s.id);
    assert.deepEqual([...s.start].sort(), [...ids].sort(), `${s.id}: start is a shuffle of the steps`);
    for (const [a, b, why] of s.rules) assert.ok(ids.includes(a) && ids.includes(b) && why.length > 20, `${s.id}: ${a} ${b}`);
    assert.equal(scoreOrder(s, ids).points, 100, `${s.id}: the steps as listed are a safe order`);
    assert.equal(scoreOrder(s, safeOrder(s)).points, 100, s.id);
    assert.ok(scoreOrder(s, s.start).points <= 50, `${s.id}: the start breaks at least half the rules`);
  }
  for (const id of Object.keys(ORDER_LESSONS)) assert.ok(SCENARIOS.some((s) => s.lesson === id), id);
});

test("pipeline order: scoring, moving and deals", () => {
  const s = byId["customer-join"];
  assert.equal(scoreOrder(s, ["load", "dedupe", "join", "sum", "check"]).points, 100);
  assert.equal(scoreOrder(s, ["load", "join", "dedupe", "sum", "check"]).points, 67);
  assert.deepEqual(move(["a", "b", "c"], 0, 1), ["b", "a", "c"]);
  assert.deepEqual(move(["a", "b", "c"], 0, -1), ["a", "b", "c"]);
  for (let i = 0; i < 30; i++) {
    const d = dealOrder(`s${i}`);
    assert.deepEqual(d, dealOrder(`s${i}`));
    assert.equal(new Set(d).size, ROUNDS);
  }
});
