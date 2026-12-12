import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, FLOW_LESSONS } from "../lib/flow/scenarios.js";
import { STAGES, allPicks, bestFlow, scoreFlow } from "../lib/flow/engine.js";
import { dealFlow, ROUNDS } from "../lib/flow/score.js";

test("build the flow: every brief can be met, and not by the cheapest or the priciest design", () => {
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  const taught = new Set();
  const priciest = STAGES.map((st) => st.options.reduce((bi, o, i, a) => (o.cost > a[bi].cost ? i : bi), 0));
  for (const s of SCENARIOS) {
    assert.ok(FLOW_LESSONS[s.lesson] && s.brief.length > 40 && ["report", "alert"].includes(s.kind), s.id);
    taught.add(s.lesson);
    const best = bestFlow(s);
    assert.ok(best, `${s.id}: some design meets the brief`);
    assert.ok(scoreFlow(s, [0, 0, 0]).points < 100, `${s.id}: cheapest fails`);
    assert.ok(scoreFlow(s, priciest).points < 100 || s.kind === "alert", `${s.id}: priciest fails`);
    for (const p of allPicks()) for (const c of scoreFlow(s, p).checks) assert.ok(c.why.length > 10, c.id);
  }
  for (const id of Object.keys(FLOW_LESSONS)) assert.ok(taught.has(id), id);
});

test("build the flow: deals", () => {
  for (let i = 0; i < 20; i++) assert.deepEqual(dealFlow(`x${i}`), dealFlow(`x${i}`));
});
