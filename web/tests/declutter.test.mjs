// Dashboard Declutter: rounds are well-formed, each needs keeping and
// removing, every lesson is taught, scoring.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, DECLUTTER_LESSONS, KEEP, REMOVE } from "../lib/declutter/scenarios.js";
import { byId, scoreDeclutter, startChoices, rightChoices, dealDeclutter, ROUNDS } from "../lib/declutter/score.js";

test("declutter: rounds are well-formed and every lesson is taught", () => {
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  const taught = new Set();
  for (const s of SCENARIOS) {
    assert.ok(s.reader && s.question && DECLUTTER_LESSONS[s.lesson], s.id);
    assert.ok(s.tiles.filter((x) => x.right === KEEP).length >= 2, `${s.id}: something to keep`);
    assert.ok(s.tiles.filter((x) => x.right === REMOVE).length >= 2, `${s.id}: something to remove`);
    assert.equal(new Set(s.tiles.map((x) => x.title)).size, s.tiles.length, s.id);
    for (const x of s.tiles) {
      assert.ok(["chart", "kpi", "table", "deco"].includes(x.kind), `${s.id}: ${x.title}`);
      assert.ok(DECLUTTER_LESSONS[x.lesson] && x.why.length > 20, `${s.id}: ${x.title}`);
      taught.add(x.lesson);
    }
    assert.equal(scoreDeclutter(s, rightChoices(s)).points, 100);
    assert.ok(scoreDeclutter(s, startChoices(s)).points < 100);
  }
  for (const id of Object.keys(DECLUTTER_LESSONS)) assert.ok(taught.has(id), id);
});

test("declutter: scoring and deals", () => {
  const s = byId.support;
  assert.equal(scoreDeclutter(s, startChoices(s)).verdict, "Still cluttered");
  assert.equal(scoreDeclutter(s, s.tiles.map(() => REMOVE)).verdict, "Cut too much");
  for (let i = 0; i < 20; i++) assert.deepEqual(dealDeclutter(`x${i}`), dealDeclutter(`x${i}`));
});
