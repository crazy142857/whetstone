import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, STAR_LESSONS } from "../lib/starbuild/scenarios.js";
import { byId, scoreStar, rightPlaces, startPlaces, choicesOf, dealStar, ROUNDS } from "../lib/starbuild/score.js";

test("star builder: rounds are well-formed and every lesson is taught", () => {
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  const taught = new Set();
  for (const s of SCENARIOS) {
    assert.ok(s.process && s.grain && s.tables.length >= 3, s.id);
    assert.equal(new Set(s.cols.map((c) => c[0])).size, s.cols.length, s.id);
    for (const [name, ex, right, lesson, why] of s.cols) {
      assert.ok(ex && right.length && right.every((r) => r >= 0 && r < choicesOf(s).length), `${s.id}: ${name}`);
      assert.ok(STAR_LESSONS[lesson] && why.length > 10, `${s.id}: ${name}`);
      taught.add(lesson);
    }
    for (const q of s.questions) assert.ok(q.needs.every((i) => s.cols[i]), `${s.id}: ${q.q}`);
    assert.ok(s.cols.some((c) => c[2].includes(0)), s.id);
    const best = scoreStar(s, rightPlaces(s));
    assert.equal(best.points, 100);
    assert.ok(best.answered.every(Boolean));
    assert.equal(scoreStar(s, startPlaces(s)).points, 0);
    assert.ok(scoreStar(s, s.cols.map(() => 0)).points < 100, `${s.id}: all in the fact isn't right`);
  }
  for (const id of Object.keys(STAR_LESSONS)) assert.ok(taught.has(id), id);
});

test("star builder: verdicts and deals", () => {
  const s = byId["retail-lines"];
  assert.equal(scoreStar(s, rightPlaces(s)).verdict, "Every question answered");
  for (let i = 0; i < 20; i++) assert.deepEqual(dealStar(`x${i}`), dealStar(`x${i}`));
});
