// Value or Effort: rounds are well-formed, every lesson and every box is
// taught, scoring, deals.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, VE_LESSONS, BOXES, BOX_HELP } from "../lib/valueeffort/scenarios.js";
import { byId, scoreBoxes, rightBoxes, dealBoxes, ROUNDS } from "../lib/valueeffort/score.js";

test("value or effort: rounds are well-formed and every lesson and box is taught", () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  for (const b of BOXES) assert.ok(BOX_HELP[b], b);
  const taught = new Set();
  const boxCount = BOXES.map(() => 0);
  for (const s of SCENARIOS) {
    assert.ok(s.who && s.task && VE_LESSONS[s.lesson], s.id);
    assert.ok(s.items.length >= 3 && s.items.length <= 5, s.id);
    for (const x of s.items) {
      assert.ok(x.name && x.detail && x.right.length && x.right.every((b) => BOXES[b]), `${s.id}: ${x.name}`);
      assert.ok(VE_LESSONS[x.lesson] && x.why.length > 20, `${s.id}: ${x.name}`);
      taught.add(x.lesson);
      boxCount[x.right[0]]++;
    }
    assert.ok(s.items.some((x) => x.lesson === s.lesson), `${s.id}: its lesson is one of its items'`);
    assert.equal(scoreBoxes(s, rightBoxes(s)).points, 100, s.id);
    // Not always the same order of boxes, so the layout gives nothing away.
    assert.notDeepEqual(rightBoxes(s), [0, 1, 2, 3], `${s.id}: items in box order`);
  }
  for (const id of Object.keys(VE_LESSONS)) assert.ok(taught.has(id), id);
  for (const [i, n] of boxCount.entries()) assert.ok(n >= 5, `${BOXES[i]} is the answer often enough`);
});

test("value or effort: scoring and deals", () => {
  const s = byId["finance-team"];
  assert.equal(scoreBoxes(s, rightBoxes(s)).points, 100);
  assert.equal(scoreBoxes(s, [null, null, null, null]).points, 0);
  const half = rightBoxes(s).map((b, i) => (i < 2 ? b : (b + 1) % 4));
  assert.equal(scoreBoxes(s, half).points, 50);
  const hr = byId.hr;
  const alt = rightBoxes(hr).map((b, i) => (hr.items[i].right[1] ?? b));
  assert.equal(scoreBoxes(hr, alt).points, 100, "any listed box counts");
  for (let i = 0; i < 30; i++) {
    const d = dealBoxes(`s${i}`);
    assert.deepEqual(d, dealBoxes(`s${i}`));
    assert.equal(new Set(d).size, ROUNDS);
  }
});
