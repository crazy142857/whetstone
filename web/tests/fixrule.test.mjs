// Fix the Rule: every round's right checks catch exactly the bad rows; no
// wrong option does as well; the engine's ops behave.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, RULE_LESSONS } from "../lib/fixrule/scenarios.js";
import { fails, flagged, scoreRules, offChoices, rightChoices, ROUNDS } from "../lib/fixrule/engine.js";
import { dealRules } from "../lib/fixrule/score.js";

test("fix the rule: the right checks are a clean catch, and only they are", () => {
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  const taught = new Set();
  for (const s of SCENARIOS) {
    assert.ok(RULE_LESSONS[s.lesson], s.id);
    taught.add(s.lesson);
    assert.ok(s.rows.some((r) => r.bad) && s.rows.some((r) => !r.bad), `${s.id}: bad and good rows`);
    for (const r of s.rows) {
      assert.equal(r.c.length, s.columns.length, s.id);
      if (r.bad) assert.ok(r.why, `${s.id}: a bad row says why`);
    }
    assert.equal(scoreRules(s, rightChoices(s)).points, 100, s.id);
    assert.ok(scoreRules(s, offChoices(s)).points < 100, `${s.id}: nothing to do with everything off`);
    for (const [k, rule] of s.rules.entries()) {
      assert.equal(rule.options[0].t, "Off");
      assert.ok(RULE_LESSONS[rule.lesson], `${s.id}: ${rule.label}`);
      taught.add(rule.lesson);
      for (let o = 0; o < rule.options.length; o++) {
        const ch = rightChoices(s);
        ch[k] = o;
        const p = scoreRules(s, ch).points;
        if (rule.right.includes(o)) assert.equal(p, 100, `${s.id}: ${rule.label} option ${o} is listed right`);
        else assert.ok(p < 100, `${s.id}: ${rule.label} option ${o} isn't listed but is a clean catch`);
      }
    }
    // Some check in every round has a wrong option that's too strict, too
    // loose or both, so the round can't be won by switching everything on.
    const all = s.rules.map((r) => r.options.length - 1);
    assert.ok(scoreRules(s, all).points < 100 || s.rules.every((r) => r.right.includes(r.options.length - 1)), s.id);
  }
  for (const id of Object.keys(RULE_LESSONS)) assert.ok(taught.has(id), id);
});

test("fix the rule: ops", () => {
  const cols = ["a", "b"];
  const rows = [["1", "2026-01-02"], ["", "2026-01-01"], ["1", "2026-01-03"]];
  assert.equal(fails({ col: "a", op: "notBlank" }, rows[1], rows, cols), true);
  assert.equal(fails({ col: "a", op: "min", v: 1 }, rows[1], rows, cols), true, "blank fails a range");
  assert.equal(fails({ col: "a", op: "unique" }, rows[0], rows, cols), false, "the first copy is kept");
  assert.equal(fails({ col: "a", op: "unique" }, rows[2], rows, cols), true);
  assert.equal(fails({ col: "b", op: "notBefore", v: "b" }, rows[0], rows, cols), false);
  assert.equal(fails({ col: "a", op: "max", v: 1000 }, ["1,500"], [["1,500"]], ["a"]), true, "thousands separators are read");
  assert.equal(fails({ col: "a", op: "pattern", v: "\\d" }, ["12"], [["12"]], ["a"]), true, "a pattern must match the whole value");
  assert.throws(() => fails({ col: "zz", op: "notBlank" }, rows[0], rows, cols));
  const s = SCENARIOS[0];
  assert.equal(flagged(s, offChoices(s)).filter(Boolean).length, 0);
  for (let i = 0; i < 20; i++) assert.deepEqual(dealRules(`x${i}`), dealRules(`x${i}`));
});
