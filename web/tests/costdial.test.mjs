// Cost Dial: scenarios are well-formed, every lesson is taught, the cases
// are deterministic and match their settings, the best threshold moves the
// way each lesson says, and scoring.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, DIAL_LESSONS } from "../lib/costdial/scenarios.js";
import { byId, casesFor, confusion, costCurve, costOf, scoreDial, dealDial, histogram, ROUNDS } from "../lib/costdial/engine.js";

test("cost dial: scenarios are well-formed and every lesson is taught", () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  for (const s of SCENARIOS) {
    assert.ok(DIAL_LESSONS[s.lesson], s.id);
    assert.ok(s.source && s.situation && s.flag && s.positive && s.costNote, s.id);
    assert.ok(s.costFP > 0 && s.costFN > 0 && s.rate > 0 && s.rate < 1, s.id);
    // The note quotes the same prices the cost uses.
    for (const c of [s.costFP, s.costFN]) assert.ok(s.costNote.includes(`RM${c.toLocaleString("en-MY")}`), `${s.id}: RM${c}`);
  }
  for (const id of Object.keys(DIAL_LESSONS)) assert.ok(SCENARIOS.some((s) => s.lesson === id), id);
});

test("cost dial: cases are deterministic and match their settings", () => {
  for (const s of SCENARIOS) {
    const cases = casesFor(s);
    assert.equal(cases.length, s.n);
    assert.equal(cases.filter((c) => c.positive).length, Math.round(s.n * s.rate), s.id);
    assert.ok(cases.every((c) => Number.isInteger(c.score) && c.score >= 0 && c.score <= 99), s.id);
    const all = confusion(cases, 0);
    assert.equal(all.fn + all.tn, 0, `${s.id}: 0 flags everything`);
    const none = confusion(cases, 100);
    assert.equal(none.tp + none.fp, 0, `${s.id}: 100 flags nothing`);
    const h = histogram(s);
    assert.equal(h.pos.reduce((a, b) => a + b, 0) + h.neg.reduce((a, b) => a + b, 0), s.n);
  }
});

test("cost dial: the best threshold moves the way each lesson says", () => {
  for (const s of SCENARIOS) {
    const { bestT, best, curve } = costCurve(s);
    assert.equal(curve[bestT], best);
    assert.equal(costOf(s, confusion(casesFor(s), bestT)), best);
    if (s.lesson === "dial-misses") assert.ok(bestT <= 45, `${s.id}: ${bestT}`);
    if (s.lesson === "dial-alarms") assert.ok(bestT >= 55, `${s.id}: ${bestT}`);
    if (s.lesson === "dial-balanced") assert.ok(Math.abs(bestT - 50) <= 5, `${s.id}: ${bestT}`);
    if (s.lesson === "dial-rare") {
      const c = confusion(casesFor(s), bestT);
      assert.ok(c.tp / (c.tp + c.fp) < 0.5, `${s.id}: most flags are false even at the best threshold`);
    }
  }
});

test("cost dial: scoring", () => {
  const s = byId["card-fraud"];
  const { bestT } = costCurve(s);
  assert.equal(scoreDial(s, bestT).points, 100);
  assert.equal(scoreDial(s, bestT).verdict, "Spot on");
  assert.equal(scoreDial(s, 50).points, 0, "the default 0.50 costs more than twice the best here");
  assert.equal(scoreDial(s, 100).points, 0);
  for (const x of SCENARIOS) for (let t = 0; t <= 100; t++) {
    const p = scoreDial(x, t).points;
    assert.ok(p >= 0 && p <= 100);
  }
});

test("cost dial: deals are deterministic", () => {
  for (let i = 0; i < 30; i++) {
    const d = dealDial(`s${i}`);
    assert.deepEqual(d, dealDial(`s${i}`));
    assert.equal(new Set(d).size, ROUNDS);
  }
});
