// Write the Query: every answer runs in real SQLite (sql.js) and returns
// rows; every trap runs and gives a different result; comparing ignores
// column names and (unless asked) row order.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { SCENARIOS, SQL_LESSONS, schemaSql } from "../lib/sqlfree/scenarios.js";
import { sameResult, hint, checkSql, pointsFor } from "../lib/sqlfree/compare.js";
import { dealSql, ROUNDS } from "../lib/sqlfree/score.js";

const require = createRequire(import.meta.url);

test("write the query: answers and traps in real SQLite", async () => {
  const SQL = await require("sql.js")();
  const db = new SQL.Database();
  db.run(schemaSql());
  const run = (q) => db.exec(q)[0] || null;
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  const taught = new Set();
  for (const s of SCENARIOS) {
    assert.ok(SQL_LESSONS[s.lesson], s.id);
    taught.add(s.lesson);
    assert.equal(checkSql(s.answer), null, `${s.id}: answer is a single SELECT`);
    const want = run(s.answer);
    assert.ok(want && want.values.length > 0, `${s.id}: answer returns rows`);
    assert.ok(sameResult(want, want, { ordered: s.ordered }));
    const trap = run(s.trap);
    assert.ok(!sameResult(trap, want, { ordered: s.ordered }), `${s.id}: the trap gives a different answer`);
  }
  for (const id of Object.keys(SQL_LESSONS)) assert.ok(taught.has(id), id);
  // Spot-check the numbers the explanations quote.
  assert.deepEqual(run(SCENARIOS.find((s) => s.id === "net-revenue").answer).values, [[2297]]);
  assert.deepEqual(run(SCENARIOS.find((s) => s.id === "march-revenue").answer).values, [[1395]]);
  assert.deepEqual(run(SCENARIOS.find((s) => s.id === "never-ordered").answer).values, [["Gopal"], ["Hana"]]);
  assert.equal(run(SCENARIOS.find((s) => s.id === "never-ordered").trap), null, "NOT IN with a NULL returns nothing");
  assert.deepEqual(run(SCENARIOS.find((s) => s.id === "top-product").answer).values, [["Curtain track"]]);
  db.close();
});

test("write the query: comparing, hints, checks, points, deals", () => {
  const a = { columns: ["n"], values: [[1], [2]] };
  assert.ok(sameResult({ columns: ["x"], values: [[2], [1]] }, a), "order and names ignored");
  assert.ok(!sameResult({ columns: ["x"], values: [[2], [1]] }, a, { ordered: true }));
  assert.ok(sameResult({ columns: ["x"], values: [["1.0"], [2.004]] }, a), "numbers compare by value");
  assert.match(hint(null, a), /no rows/);
  assert.match(hint({ columns: ["a", "b"], values: [[1, 2]] }, a), /1 column/);
  assert.match(hint({ columns: ["a"], values: [[1]] }, a), /2 rows/);
  assert.equal(checkSql("select 1;"), null);
  assert.ok(checkSql("DELETE FROM orders"));
  assert.ok(checkSql("select 1; drop table orders"));
  assert.deepEqual([1, 2, 3, 4].map((t) => pointsFor(t, true)), [100, 60, 30, 0]);
  assert.equal(pointsFor(1, false), 0);
  for (let i = 0; i < 20; i++) assert.deepEqual(dealSql(`x${i}`), dealSql(`x${i}`));
});
