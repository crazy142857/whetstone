// Classify It: files are well-formed, every lesson and label is taught,
// scoring favours a label one step too tight over one too open, deals.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, CI_LESSONS, LEVELS, AUDIENCE } from "../lib/classify/scenarios.js";
import { byId, scoreClassify, dealClassify, rightLabels, markOf, ROUNDS } from "../lib/classify/score.js";

test("classify it: files are well-formed, every lesson and label taught", () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  assert.equal(AUDIENCE.length, LEVELS.length);
  const taught = new Set();
  const levels = new Set();
  for (const s of SCENARIOS) {
    assert.ok(CI_LESSONS[s.lesson], s.id);
    assert.equal(s.docs.length, 5, s.id);
    assert.ok(s.docs.some((d) => d.lesson === s.lesson), `${s.id}: the round's lesson is one of its files`);
    assert.ok(new Set(s.docs.map((d) => d.level)).size >= 3, `${s.id}: at least three different labels`);
    for (const d of s.docs) {
      assert.ok(Number.isInteger(d.level) && LEVELS[d.level], `${s.id}: ${d.name}`);
      assert.ok(CI_LESSONS[d.lesson], `${s.id}: ${d.lesson}`);
      assert.ok(d.why.length > 40 && d.desc.length > 10, `${s.id}: ${d.name}`);
      taught.add(d.lesson);
      levels.add(d.level);
    }
  }
  for (const id of Object.keys(CI_LESSONS)) assert.ok(taught.has(id), id);
  assert.equal(levels.size, LEVELS.length);
});

test("classify it: scoring", () => {
  assert.equal(markOf(2, 2), 1);
  assert.equal(markOf(2, 3), 0.5);
  assert.equal(markOf(2, 1), 0);
  assert.equal(markOf(1, 3), 0);
  for (const s of SCENARIOS) {
    assert.equal(scoreClassify(s, rightLabels(s)).points, 100);
    const allTop = scoreClassify(s, s.docs.map(() => 3));
    const allBottom = scoreClassify(s, s.docs.map(() => 0));
    assert.ok(allTop.points < 60 && allBottom.points < 60, `${s.id}: a blanket label doesn't pass`);
  }
  const s = byId["hr-drive"];
  const r = scoreClassify(s, [3, 1, 1, 3, 2]);
  assert.equal(r.points, 90);
  assert.equal(r.verdict, "A file locked too tight");
  assert.equal(scoreClassify(s, [2, 0, 1, 3, 2]).verdict, "A file left too open");
});

test("classify it: deals are fixed per seed", () => {
  const d = dealClassify("abc");
  assert.equal(d.length, ROUNDS);
  assert.deepEqual(d, dealClassify("abc"));
  assert.equal(new Set(d).size, ROUNDS);
});
