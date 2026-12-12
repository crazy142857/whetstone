// Match the Records: content is well-formed, every lesson is taught, both
// answers come up, scoring and deals.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, MR_LESSONS } from "../lib/match/scenarios.js";
import { byId, scoreMatch, dealMatch, rightCalls, ROUNDS, SAME, APART } from "../lib/match/score.js";

const digits = (s) => s.replace(/\D/g, "").replace(/^60/, "0");

test("match records: records and pairs are well-formed, every lesson taught", () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  const taught = new Set();
  let same = 0;
  let apart = 0;
  for (const s of SCENARIOS) {
    assert.ok(MR_LESSONS[s.lesson], s.id);
    assert.ok(s.records.length >= 4 && s.records.length <= 6, s.id);
    for (const r of s.records) assert.equal(r.length, s.columns.length, s.id);
    assert.ok(s.pairs.length >= 3 && s.pairs.length <= 4, s.id);
    assert.ok(s.pairs.some((p) => p.lesson === s.lesson), `${s.id}: the round's lesson is one of its pairs`);
    const seen = new Set();
    for (const p of s.pairs) {
      assert.ok(p.a !== p.b && s.records[p.a] && s.records[p.b], s.id);
      const key = [p.a, p.b].sort().join("-");
      assert.ok(!seen.has(key), `${s.id}: pair listed twice`);
      seen.add(key);
      assert.ok(MR_LESSONS[p.lesson], `${s.id}: ${p.lesson}`);
      assert.ok(p.why.length > 40, s.id);
      taught.add(p.lesson);
      if (p.same) same++;
      else apart++;
    }
    for (const r of s.records)
      for (const v of r) if (v.includes("@")) assert.match(v.toLowerCase(), /@[a-z]+\.example$/, `${s.id}: only .example emails`);
  }
  for (const id of Object.keys(MR_LESSONS)) assert.ok(taught.has(id), id);
  assert.ok(same >= 8 && apart >= 8, "both answers come up often");
});

test("match records: a 'same person' pair shares strong details once cleaned", () => {
  for (const s of SCENARIOS) {
    const strong = s.columns.map((c, i) => (["Email", "Phone", "Born"].includes(c) ? i : -1)).filter((i) => i >= 0);
    for (const p of s.pairs.filter((x) => x.same)) {
      const A = s.records[p.a];
      const B = s.records[p.b];
      const agree = strong.filter((i) => (s.columns[i] === "Phone" ? digits(A[i]) === digits(B[i]) : A[i].toLowerCase() === B[i].toLowerCase()));
      assert.ok(agree.length >= Math.min(2, strong.length), `${s.id} ${p.a}-${p.b}: strong details agree`);
    }
    for (const p of s.pairs.filter((x) => !x.same)) {
      const A = s.records[p.a];
      const B = s.records[p.b];
      const differ = s.columns.filter((_, i) => (s.columns[i] === "Phone" ? digits(A[i]) !== digits(B[i]) : A[i].toLowerCase() !== B[i].toLowerCase()));
      assert.ok(differ.length >= 1, `${s.id} ${p.a}-${p.b}: something differs`);
    }
  }
});

test("match records: scoring", () => {
  for (const s of SCENARIOS) {
    assert.equal(scoreMatch(s, rightCalls(s)).points, 100);
    const allSame = scoreMatch(s, s.pairs.map(() => SAME));
    const allApart = scoreMatch(s, s.pairs.map(() => APART));
    assert.ok(allSame.points < 100 && allApart.points < 100, `${s.id}: neither blanket answer wins`);
    if (allSame.wrongMerges) assert.ok(allSame.points < Math.round((100 * (s.pairs.length - allSame.wrongMerges)) / s.pairs.length));
  }
  const s = byId["loyalty-two-shops"];
  const r = scoreMatch(s, [SAME, SAME, SAME]);
  assert.equal(r.wrongMerges, 1);
  assert.equal(r.points, Math.round((100 * 1.5) / 3));
  assert.equal(r.verdict, "Two people merged into one");
});

test("match records: deals are fixed per seed", () => {
  const d = dealMatch("abc");
  assert.equal(d.length, ROUNDS);
  assert.deepEqual(d, dealMatch("abc"));
  assert.equal(new Set(d).size, ROUNDS);
});
