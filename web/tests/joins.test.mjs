// Join Explosion: run every scenario's join on its own tables and check the
// right option is the real answer (row count, distinct count or sum).
import test from "node:test";
import assert from "node:assert/strict";
import JOINS from "../lib/quiz/games/joins.js";
import { answerOf } from "../lib/quiz/engine.js";

const rowsOf = (t) => t.rows.map((r) => Object.fromEntries(t.columns.map((c, i) => [c, r[i] === "NULL" ? null : r[i]])));

function run(s) {
  const [L, R] = s.tables.map(rowsOf);
  const c = s.check;
  let out = [];
  for (const l of L) {
    const hits = c.join === "cross" ? R : R.filter((r) => l[c.leftKey] !== null && l[c.leftKey] === r[c.rightKey]);
    if (hits.length) for (const r of hits) out.push({ l, r });
    else if (c.join === "left") out.push({ l, r: null });
  }
  if (c.where) out = out.filter((x) => x.r && x.r[c.where.col] === c.where.eq);
  if (c.distinct) return new Set(out.map((x) => x.l[c.distinct])).size;
  if (c.sum) return out.reduce((a, x) => a + Number(x.l[c.sum]), 0);
  return out.length;
}

test("join explosion: every right option is what the join really returns", () => {
  for (const s of JOINS.scenarios) {
    assert.ok(s.check && s.tables.length === 2 && s.code, s.id);
    const expected = Number(s.options[answerOf(s)].t.replace(/,/g, ""));
    assert.equal(run(s), expected, s.id);
    // No other option is accidentally also the answer.
    assert.equal(s.options.filter((o) => Number(o.t.replace(/,/g, "")) === expected).length, 1, s.id);
  }
});
