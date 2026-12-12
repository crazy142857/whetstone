// Feature or Leak: rounds are well-formed, every lesson is taught, there's
// something to leave out and something to keep in every round, scoring.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, FEATURE_LESSONS, USE, DROP } from "../lib/features/scenarios.js";
import { byId, scoreFeatures, startChoices, rightChoices, dealFeatures, ROUNDS } from "../lib/features/score.js";

test("feature or leak: rounds are well-formed and every lesson is taught", () => {
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  const taught = new Set();
  for (const s of SCENARIOS) {
    assert.ok(s.model && s.when && FEATURE_LESSONS[s.lesson], s.id);
    assert.ok(s.features.some((x) => x.right === USE) && s.features.some((x) => x.right === DROP), `${s.id}: keep some, drop some`);
    for (const x of s.features) {
      assert.ok(FEATURE_LESSONS[x.lesson] && x.why.length > 20 && x.desc, `${s.id}: ${x.name}`);
      assert.equal(x.lesson === "fl-keep", x.right === USE, `${s.id}: ${x.name} keep lesson matches`);
      taught.add(x.lesson);
    }
    assert.ok(s.features.some((x) => x.lesson === s.lesson), s.id);
    assert.equal(scoreFeatures(s, rightChoices(s)).points, 100);
    assert.ok(scoreFeatures(s, startChoices(s)).points < 100);
  }
  for (const id of Object.keys(FEATURE_LESSONS)) assert.ok(taught.has(id), id);
});

test("feature or leak: scoring and deals", () => {
  const s = byId.churn;
  assert.equal(scoreFeatures(s, startChoices(s)).verdict, "Something leaked in");
  assert.equal(scoreFeatures(s, s.features.map(() => DROP)).verdict, "Too cautious");
  assert.equal(scoreFeatures(s, s.features.map(() => DROP)).points, 40);
  for (let i = 0; i < 20; i++) assert.deepEqual(dealFeatures(`x${i}`), dealFeatures(`x${i}`));
});
