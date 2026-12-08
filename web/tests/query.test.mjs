// Build the Query: the tiny engine follows SQL's rules, every round's
// starting query is wrong and its answer right, lessons, deals.
import test from "node:test";
import assert from "node:assert/strict";
import { runQuery, toSql } from "../lib/query/engine.js";
import { SCENARIOS, TABLES, QUERY_LESSONS } from "../lib/query/scenarios.js";
import { byId, buildQuery, resultFor, scoreQuery, startChoices, dealQuery, ROUNDS } from "../lib/query/score.js";

const T = {
  a: { columns: ["id", "v"], rows: [[1, 10], [2, null], [3, 30]] },
  b: { columns: ["a_id", "w"], rows: [[1, "x"], [1, "y"], [3, null]] },
};

test("query engine: SQL's rules for NULLs, joins and counts", () => {
  const one = (q) => runQuery(T, q).rows[0][0];
  assert.equal(one({ from: "a", agg: { fn: "count" } }), 3);
  assert.equal(one({ from: "a", agg: { fn: "count", col: "a.v" } }), 2, "COUNT(col) skips NULL");
  assert.equal(one({ from: "a", agg: { fn: "avg", col: "a.v" } }), 20, "AVG skips NULL");
  assert.equal(one({ from: "a", where: [{ col: "a.v", op: "!=", value: 10 }], agg: { fn: "count" } }), 1, "NULL != 10 is not true");
  assert.equal(one({ from: "a", join: { table: "b", type: "inner", on: ["a.id", "b.a_id"] }, agg: { fn: "count" } }), 3, "inner join repeats per match");
  assert.equal(one({ from: "a", join: { table: "b", type: "left", on: ["a.id", "b.a_id"] }, agg: { fn: "count" } }), 4, "left join keeps a.id 2");
  assert.equal(one({ from: "a", join: { table: "b", type: "left", on: ["a.id", "b.a_id"] }, agg: { fn: "sum", col: "a.v" } }), 50, "fan-out double counts");
  const g = runQuery(T, { from: "b", groupBy: "b.w", agg: { fn: "count" } });
  assert.deepEqual(g.rows, [["x", 1], ["y", 1], [null, 1]], "NULL group last");
  assert.match(toSql({ from: "a", where: [{ col: "a.v", op: "is null" }], agg: { fn: "count" } }), /WHERE a\.v IS NULL/);
});

test("build the query: rounds are well-formed and every lesson is taught", () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  for (const s of SCENARIOS) {
    assert.ok(QUERY_LESSONS[s.lesson] && s.question && s.why, s.id);
    assert.equal(s.answer.length, s.slots.length, s.id);
    for (const t of s.tables) assert.ok(TABLES[t], `${s.id}: ${t}`);
    assert.equal(scoreQuery(s, s.answer).points, 100, s.id);
    assert.equal(scoreQuery(s, startChoices(s)).points, 0, `${s.id}: the starting query is wrong`);
    // Every table the query reads is shown to the player.
    const q = buildQuery(s, s.answer);
    for (const t of [q.from, q.join?.table].filter(Boolean)) assert.ok(s.tables.includes(t), `${s.id}: shows ${t}`);
    // Each number quoted in the reveal for the answer is the answer.
    for (const [, v] of resultFor(s, s.answer).rows.map((r) => [r[0], r[r.length - 1]])) {
      const shown = typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: 2 }) : null;
      if (shown && v >= 100) assert.ok(s.why.includes(shown) || s.why.includes(`RM${shown}`) || s.lesson === "q-left-join" || s.lesson === "q-group-by", `${s.id}: ${shown} in why`);
    }
  }
  for (const id of Object.keys(QUERY_LESSONS)) assert.ok(SCENARIOS.some((s) => s.lesson === id), id);
});

test("build the query: deals are deterministic", () => {
  for (let i = 0; i < 30; i++) {
    const d = dealQuery(`s${i}`);
    assert.deepEqual(d, dealQuery(`s${i}`));
    assert.equal(new Set(d).size, ROUNDS);
  }
  assert.equal(byId["no-save10"].answer[0], 1);
});
