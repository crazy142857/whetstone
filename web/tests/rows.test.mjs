// Bad Rows: content is well-formed, every lesson is taught, the sums in
// the tables really hold (or really break, on row-math rows), scoring
// and deals.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, ROW_LESSONS } from "../lib/rows/scenarios.js";
import { byId, badRows, scoreRows, dealRows } from "../lib/rows/score.js";
import { ROUNDS_PER_GAME } from "../lib/security/deck.js";

const num = (s) => Number(String(s).replace(/,/g, ""));
const mins = (s) => {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
};

test("bad rows: tables are well-formed and every lesson is taught", () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.ok(SCENARIOS.length >= ROUNDS_PER_GAME + 4);
  const taught = new Set();
  for (const s of SCENARIOS) {
    assert.ok(s.source && s.columns.length >= 3 && s.columns.length <= 4, s.id);
    assert.ok(s.rows.length >= 5 && s.rows.length <= 7, s.id);
    assert.ok(ROW_LESSONS[s.lesson], s.id);
    taught.add(s.lesson);
    for (const [i, r] of s.rows.entries()) {
      assert.equal(r.c.length, s.columns.length, `${s.id} row ${i}`);
      if (r.bad) {
        assert.ok(ROW_LESSONS[r.bad] && r.bad !== "row-clean", `${s.id} row ${i}`);
        assert.ok(r.why && r.why.length > 30, `${s.id} row ${i}`);
        taught.add(r.bad);
      } else assert.equal(r.why, undefined, `${s.id} row ${i}`);
      if (r.dupOf !== undefined) {
        assert.equal(r.bad, "row-duplicate", s.id);
        assert.deepEqual(r.c, s.rows[r.dupOf].c, `${s.id}: a duplicate matches its original`);
      }
    }
    const bad = badRows(s);
    if (s.lesson === "row-clean") {
      assert.equal(bad.length, 0, s.id);
      assert.ok(s.clean && s.clean.length > 40, s.id);
    } else {
      assert.ok(bad.length >= 1 && bad.length <= 3, s.id);
      assert.ok(bad.some((i) => s.rows[i].bad === s.lesson), `${s.id}: the round's lesson is one of its bad rows`);
    }
  }
  for (const id of Object.keys(ROW_LESSONS)) assert.ok(taught.has(id), id);
});

test("bad rows: the sums hold on every row except row-math ones", () => {
  for (const s of SCENARIOS.filter((x) => x.math)) {
    const { a, b, total, op } = s.math;
    for (const [i, r] of s.rows.entries()) {
      const want =
        op === "*" ? Math.round(num(r.c[a]) * num(r.c[b]) * 100) / 100 : (mins(r.c[b]) - mins(r.c[a])) / 60;
      const ok = Math.abs(want - num(r.c[total])) < 0.005;
      assert.equal(ok, r.bad !== "row-math", `${s.id} row ${i}`);
    }
  }
});

test("bad rows: the meter's daily use matches the readings except where flagged", () => {
  const s = byId["meter-readings"];
  for (let i = 1; i < s.rows.length; i++) {
    const r = s.rows[i];
    const diff = num(r.c[1]) - num(s.rows[i - 1].c[1]);
    if (!r.bad) assert.equal(diff, num(r.c[2]), `row ${i}`);
  }
});

test("bad rows: scoring", () => {
  const s = byId["sen-ringgit"];
  assert.equal(scoreRows(s, [2, 4]).points, 100);
  assert.equal(scoreRows(s, [2]).points, 50);
  assert.equal(scoreRows(s, [2, 4, 0]).points, 75);
  assert.equal(scoreRows(s, []).verdict, "They got through");
  const clean = byId["branch-sales"];
  assert.equal(scoreRows(clean, []).points, 100);
  assert.equal(scoreRows(clean, [1]).verdict, "False alarm");
  // Either copy of a duplicate counts, and flagging both isn't penalised.
  const dup = byId["payments-twice"];
  assert.equal(scoreRows(dup, [2]).points, 100);
  assert.equal(scoreRows(dup, [3]).points, 100);
  assert.equal(scoreRows(dup, [2, 3]).points, 100);
  assert.equal(scoreRows(dup, [2, 0]).points, 75);
});

test("bad rows: deals are deterministic and include a clean table", () => {
  for (let i = 0; i < 50; i++) {
    const d = dealRows(`s${i}`);
    assert.deepEqual(d, dealRows(`s${i}`));
    assert.equal(new Set(d).size, ROUNDS_PER_GAME);
    assert.ok(d.some((id) => badRows(byId[id]).length === 0));
  }
});
