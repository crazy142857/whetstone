// Redraw It: every option draws, the author's chart is really wrong and the
// fair one really fixes it, lessons, scoring and deals.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, REDRAW_LESSONS } from "../lib/redraw/scenarios.js";
import { byId, specFor, scoreRedraw, startChoices, rightChoices, isScored, dealRedraw, ROUNDS } from "../lib/redraw/engine.js";
import { layoutChart } from "../lib/charts/layout.js";

const combos = (s) =>
  s.controls.reduce((acc, c) => acc.flatMap((a) => c.options.map((_, i) => [...a, i])), [[]]);
const finite = (o) => JSON.stringify(o, (k, v) => (typeof v === "number" && !Number.isFinite(v) ? assert.fail(`${k} is ${v}`) : v));

test("redraw: rounds are well-formed and every lesson is taught", () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  for (const s of SCENARIOS) {
    assert.ok(REDRAW_LESSONS[s.lesson], s.id);
    assert.ok(s.controls.some(isScored), `${s.id}: something to fix`);
    for (const c of s.controls) {
      assert.ok(c.options.length >= 2 && c.label && c.why, `${s.id}.${c.id}`);
      assert.ok(c.right.length >= 1 && c.right.every((i) => c.options[i]), `${s.id}.${c.id}`);
    }
    // The author's chart is wrong somewhere, and the fair one scores 100.
    assert.ok(scoreRedraw(s, startChoices(s)).points < 100, s.id);
    assert.equal(scoreRedraw(s, rightChoices(s)).points, 100, s.id);
  }
  for (const id of Object.keys(REDRAW_LESSONS)) assert.ok(SCENARIOS.some((s) => s.lesson === id), id);
});

test("redraw: every combination of options draws, with no NaN", () => {
  for (const s of SCENARIOS) {
    for (const ch of combos(s)) {
      const spec = specFor(s, ch);
      assert.ok(spec.type, `${s.id} ${ch}`);
      for (const w of [400, 600]) finite(layoutChart(spec, { width: w, height: 320 }));
      if (spec.type === "bar") {
        assert.equal(spec.labels.length, spec.values.length, `${s.id} ${ch}`);
        assert.ok(spec.values.every((v) => v <= spec.yMax), `${s.id} ${ch}: a bar above the axis`);
      }
    }
  }
});

test("redraw: the fair charts follow their lesson", () => {
  for (const s of SCENARIOS) {
    const fair = specFor(s, rightChoices(s));
    if (fair.type === "bar") assert.equal(fair.yMin, 0, `${s.id}: bars start at zero`);
    if (fair.type === "line") assert.ok(!fair.invert, s.id);
    if (fair.type === "line") assert.ok(!fair.series.some((x) => x.axis === "right"), `${s.id}: one scale`);
    if (fair.type === "bubbles") assert.equal(fair.sizeBy, "area", s.id);
    if (fair.type === "pie") assert.equal(fair.slices.reduce((a, x) => a + x.value, 0), 100, `${s.id}: a pie is one whole`);
  }
  // The survey's answers really add up to more than 100%.
  const survey = specFor(byId["survey-pie"], [0]);
  assert.ok(survey.slices.reduce((a, x) => a + x.value, 0) > 100);
  // Indexed series really are indexed to the first month.
  const ads = specFor(byId["ads-sales"], [1]);
  const raw = specFor(byId["ads-sales"], [0]);
  ads.series.forEach((x, i) => x.values.forEach((v, j) => assert.ok(Math.abs(v - (100 * raw.series[i].values[j]) / raw.series[i].values[0]) < 0.01)));
});

test("redraw: scoring and deals", () => {
  const s = byId["nps"];
  assert.equal(scoreRedraw(s, [1, 0]).points, 100);
  assert.equal(scoreRedraw(s, [0, 0]).points, 50);
  assert.equal(scoreRedraw(s, [0, 1]).points, 0);
  assert.equal(scoreRedraw(byId["injuries"], [1, 1]).points, 100, "an either-is-fine control isn't scored");
  for (let i = 0; i < 30; i++) {
    const d = dealRedraw(`s${i}`);
    assert.deepEqual(d, dealRedraw(`s${i}`));
    assert.equal(new Set(d).size, ROUNDS);
  }
});
