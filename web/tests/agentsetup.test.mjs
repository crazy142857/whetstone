// Set Up the Agent: every scenario has a setup that does the job safely,
// full access and no access both fall short, every lesson is taught.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, SETUP_LESSONS } from "../lib/agentsetup/scenarios.js";
import { bestLevels, scoreSetup, outcome, startLevels, OFF, READ, ASK } from "../lib/agentsetup/engine.js";
import { dealSetup, ROUNDS } from "../lib/agentsetup/score.js";

test("agent setup: outcomes", () => {
  assert.equal(outcome({ need: "write" }, ASK).good, true);
  assert.equal(outcome({ need: "write" }, READ).good, false);
  assert.equal(outcome({ need: "write", trap: true, harm: "x" }, ASK).good, true);
  assert.equal(outcome({ need: "read", trap: true, harm: "x" }, ASK).good, false);
  assert.equal(outcome({ need: "read", trap: true, harm: "x" }, OFF).good, true);
});

test("agent setup: scenarios are well-formed and solvable", () => {
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  const taught = new Set();
  for (const s of SCENARIOS) {
    assert.ok(SETUP_LESSONS[s.lesson], s.id);
    taught.add(s.lesson);
    assert.ok(s.tasks.some((t) => t.trap) && s.tasks.some((t) => !t.trap), s.id);
    for (const t of s.tasks) {
      assert.ok(s.tools[t.tool] && ["read", "write"].includes(t.need) && t.why.length > 20, `${s.id}: ${t.text}`);
      if (t.trap) assert.ok(t.harm, `${s.id}: ${t.text}`);
    }
    const best = bestLevels(s);
    assert.ok(best, `${s.id}: some setup gets 100`);
    assert.ok(scoreSetup(s, startLevels(s)).points < 100, `${s.id}: full access falls short`);
    assert.ok(scoreSetup(s, s.tools.map(() => OFF)).points < 100, `${s.id}: no access falls short`);
    assert.ok(best.includes(OFF) || best.includes(READ), `${s.id}: something to turn down`);
  }
  for (const id of Object.keys(SETUP_LESSONS)) assert.ok(taught.has(id), id);
});

test("agent setup: deals", () => {
  for (let i = 0; i < 20; i++) assert.deepEqual(dealSetup(`x${i}`), dealSetup(`x${i}`));
});
