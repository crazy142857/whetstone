// Grant It: rounds are well-formed, the starting grants are wrong, every
// lesson is taught, both "too much" and "too little" appear, scoring, deals.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, GRANT_LESSONS, LEVELS } from "../lib/grant/scenarios.js";
import { byId, scoreGrant, startLevels, rightLevels, dealGrant, ROUNDS } from "../lib/grant/score.js";

test("grant it: rounds are well-formed and every lesson is taught", () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  const taught = new Set();
  let tooLittle = 0;
  for (const s of SCENARIOS) {
    assert.ok(s.who && s.task && GRANT_LESSONS[s.lesson], s.id);
    assert.ok(s.items.length >= 3 && s.items.length <= 5, s.id);
    for (const x of s.items) {
      assert.ok(LEVELS[x.start] && x.right.length && x.right.every((l) => LEVELS[l]), `${s.id}: ${x.name}`);
      assert.ok(GRANT_LESSONS[x.lesson] && x.why.length > 30, `${s.id}: ${x.name}`);
      taught.add(x.lesson);
      if (Math.max(...x.right) > x.start) tooLittle++;
    }
    assert.ok(s.items.some((x) => x.lesson === s.lesson), `${s.id}: its lesson is one of its items'`);
    assert.ok(scoreGrant(s, startLevels(s)).points < 100, `${s.id}: something to fix`);
    assert.equal(scoreGrant(s, rightLevels(s)).points, 100, s.id);
  }
  for (const id of Object.keys(GRANT_LESSONS)) assert.ok(taught.has(id), id);
  assert.ok(tooLittle >= 5, "too little access shows up as well as too much");
});

test("grant it: scoring and deals", () => {
  const s = byId["churn-analyst"];
  assert.equal(scoreGrant(s, [2, 1, 0, 1]).points, 100);
  assert.equal(scoreGrant(s, [2, 0, 0, 2]).points, 100, "any listed level counts");
  assert.equal(scoreGrant(s, [3, 2, 2, 0]).points, 0);
  assert.equal(scoreGrant(s, [2, 2, 0, 0]).points, 50);
  for (let i = 0; i < 30; i++) {
    const d = dealGrant(`s${i}`);
    assert.deepEqual(d, dealGrant(`s${i}`));
    assert.equal(new Set(d).size, ROUNDS);
  }
});
