// Unit tests for the "Reading data" deck games and the shared lesson list:
// content is well-formed, every lesson is taught somewhere, deals are
// deterministic, scoring is right, and the numbers in the reveals add up.
import test from "node:test";
import assert from "node:assert/strict";
import { ALL_LESSONS, LESSON_GAMES, GUIDES, lessonsOf } from "../lib/lessons.js";
import { LESSONS as SEC } from "../lib/security/lessons.js";
import { DATA_LESSONS } from "../lib/data/lessons.js";
import { QUIZZES } from "../lib/quiz/index.js";
import { ROW_LESSONS } from "../lib/rows/scenarios.js";
import { DIAL_LESSONS } from "../lib/costdial/scenarios.js";
import { REDRAW_LESSONS } from "../lib/redraw/scenarios.js";
import { QUERY_LESSONS } from "../lib/query/scenarios.js";
import { GRANT_LESSONS } from "../lib/grant/scenarios.js";
import { ORDER_LESSONS } from "../lib/order/scenarios.js";
import { VE_LESSONS } from "../lib/valueeffort/scenarios.js";
import { CI_LESSONS } from "../lib/classify/scenarios.js";
import { MR_LESSONS } from "../lib/match/scenarios.js";
import { TYCOON_LESSONS } from "../lib/tycoon/scenarios.js";
import { FLOW_LESSONS } from "../lib/flow/scenarios.js";
import { STAR_LESSONS } from "../lib/starbuild/scenarios.js";
import { SETUP_LESSONS } from "../lib/agentsetup/scenarios.js";
import { PHISH_LESSONS } from "../lib/phish/scenarios.js";
import { SQL_LESSONS } from "../lib/sqlfree/scenarios.js";
import { DECLUTTER_LESSONS } from "../lib/declutter/scenarios.js";
import { RULE_LESSONS } from "../lib/fixrule/scenarios.js";
import { FEATURE_LESSONS } from "../lib/features/scenarios.js";
import { ROUNDS_PER_GAME } from "../lib/security/deck.js";
import { SCENARIOS as SPIN } from "../lib/spin/scenarios.js";
import { byId as spinById, answerOf, scoreSpin, dealSpin, HOLDS_UP_CHOICE } from "../lib/spin/score.js";

const SEEDS = Array.from({ length: 50 }, (_, i) => `s${i}`);
const unique = (list) => new Set(list).size === list.length;

test("lessons: one id space, every lesson's game is listed, every game has a guide", () => {
  const lists = [Object.keys(SEC), Object.keys(DATA_LESSONS), Object.keys(ROW_LESSONS), Object.keys(DIAL_LESSONS), Object.keys(REDRAW_LESSONS), Object.keys(QUERY_LESSONS), Object.keys(GRANT_LESSONS), Object.keys(ORDER_LESSONS), Object.keys(VE_LESSONS), Object.keys(CI_LESSONS), Object.keys(MR_LESSONS), Object.keys(TYCOON_LESSONS), Object.keys(FLOW_LESSONS), Object.keys(STAR_LESSONS), Object.keys(SETUP_LESSONS), Object.keys(PHISH_LESSONS), Object.keys(SQL_LESSONS), Object.keys(DECLUTTER_LESSONS), Object.keys(RULE_LESSONS), Object.keys(FEATURE_LESSONS), ...QUIZZES.map((q) => Object.keys(q.lessons))];
  const ids = lists.flat();
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], "lesson id used twice");
  assert.equal(Object.keys(ALL_LESSONS).length, ids.length);
  for (const [id, l] of Object.entries(ALL_LESSONS)) {
    assert.ok(LESSON_GAMES[l.game], id);
    assert.ok(l.title && l.summary.length > 40 && l.defend.length > 20, id);
  }
  for (const g of GUIDES) for (const [slug] of Object.entries(g.games)) assert.ok(lessonsOf(slug).length > 0, slug);
});

test("stat or spin: scenarios are well-formed and cover every lesson", () => {
  assert.ok(unique(SPIN.map((s) => s.id)));
  assert.ok(SPIN.length >= ROUNDS_PER_GAME + 4);
  for (const s of SPIN) {
    assert.equal(DATA_LESSONS[s.lesson]?.game, "spin", s.id);
    assert.ok(s.source && s.who && s.claim && s.why && s.better, s.id);
    assert.ok(s.facts.length >= 2, s.id);
    assert.equal(s.options.length, 3, s.id);
    const rights = s.options.filter((o) => o.right).length;
    if (s.lesson === "fair-claim") assert.equal(rights, 0, s.id);
    else assert.equal(rights, 1, s.id);
  }
  for (const l of lessonsOf("spin")) assert.ok(SPIN.some((s) => s.lesson === l.id), l.id);
  // The right option isn't always in the same place.
  const places = new Set(SPIN.filter((s) => s.lesson !== "fair-claim").map(answerOf));
  assert.equal(places.size, 3);
});

test("stat or spin: scoring", () => {
  const s = spinById["fraud-flag"];
  assert.equal(scoreSpin(s, 0).points, 100);
  assert.equal(scoreSpin(s, 1).points, 0);
  assert.equal(scoreSpin(s, HOLDS_UP_CHOICE).verdict, "Fooled");
  const fair = spinById["second-shift"];
  assert.equal(scoreSpin(fair, HOLDS_UP_CHOICE).points, 100);
  assert.equal(scoreSpin(fair, 0).verdict, "Too suspicious");
});

test("stat or spin: deals are deterministic, distinct, and include a fair claim", () => {
  for (const seed of SEEDS) {
    const d = dealSpin(seed);
    assert.deepEqual(d, dealSpin(seed));
    assert.equal(d.length, ROUNDS_PER_GAME);
    assert.ok(unique(d));
    assert.ok(d.some((id) => answerOf(spinById[id]) === HOLDS_UP_CHOICE), seed);
  }
  assert.notDeepEqual(dealSpin("a"), dealSpin("b"));
});

test("stat or spin: the numbers in the reveals add up", () => {
  // Fraud: 1 in 1,000, 99% caught, 1% false alarms -> about 9% of flags are fraud.
  const n = 100000, fraud = n / 1000, caught = fraud * 0.99, falseFlags = (n - fraud) * 0.01;
  assert.equal(caught, 99);
  assert.equal(Math.round(falseFlags), 999);
  assert.equal(Math.round((100 * caught) / (caught + falseFlags)), 9);
  assert.ok(spinById["fraud-flag"].why.includes("1,098") && caught + Math.round(falseFlags) === 1098);
  // Warehouses: 7 per 100,000 hours on both sides.
  assert.equal(Math.round((42 / 600000) * 1e7) / 100, 7);
  assert.equal(Math.round((28 / 400000) * 1e7) / 100, 7);
  // Phishing: 10% everywhere.
  assert.equal(85 / 850, 0.1);
  assert.equal(15 / 150, 0.1);
  // Defects: 4% -> 6% is +50%.
  assert.equal(6 / 4, 1.5);
  // Supplier: 1 extra failure per 1,000 on a million parts at RM 150.
  assert.equal(((2 - 1) / 1000) * 1e6 * 150, 150000);
  // Checkout: 61.0% vs 62.4% with 40,000 a side: SE about a third of a point, z about 4, p well under 0.001.
  const p = 0.617, se = Math.sqrt(p * (1 - p) * (2 / 40000));
  assert.ok(Math.abs(se * 100 - 1 / 3) < 0.03, `se ${se}`);
  const z = 0.014 / se;
  assert.ok(z > 3.8 && z < 4.3, `z ${z}`);
  const pTwoSided = 2 * (1 - normalCdf(z));
  assert.ok(pTwoSided < 0.001, `p ${pTwoSided}`);
});

// Standard normal CDF (Abramowitz-Stegun 7.1.26), good to about 1e-7.
function normalCdf(z) {
  const t = 1 / (1 + 0.3275911 * (Math.abs(z) / Math.SQRT2));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}

import { SCENARIOS as CHARTS } from "../lib/charts/scenarios.js";
import { byId as chartById, answerOf as chartAnswer, scoreChart, dealCharts, HONEST_CHOICE } from "../lib/charts/score.js";
import { layoutChart, niceCeil, fmtValue } from "../lib/charts/layout.js";

const hasRight = (c) => c.type === "line" && c.series.some((s) => s.axis === "right");
const sum = (xs) => xs.reduce((a, b) => a + b, 0);

test("chart crimes: scenarios are well-formed and cover every lesson", () => {
  assert.ok(unique(CHARTS.map((s) => s.id)));
  assert.ok(CHARTS.length >= ROUNDS_PER_GAME + 4);
  for (const s of CHARTS) {
    assert.equal(DATA_LESSONS[s.lesson]?.game, "charts", s.id);
    assert.ok(s.source && s.title && s.why.length > 60 && s.chart && s.honest, s.id);
    assert.equal(s.options.length, 3, s.id);
    assert.equal(s.options.filter((o) => o.right).length, s.lesson === "fair-chart" ? 0 : 1, s.id);
  }
  for (const l of lessonsOf("charts")) assert.ok(CHARTS.some((s) => s.lesson === l.id), l.id);
  assert.equal(new Set(CHARTS.filter((s) => s.lesson !== "fair-chart").map(chartAnswer)).size, 3);
});

test("chart crimes: each crime is really in the chart, and the honest version fixes it", () => {
  for (const s of CHARTS) {
    const c = s.chart, h = s.honest;
    switch (s.lesson) {
      case "truncated-axis":
        assert.ok(c.type === "bar" && c.yMin > 0 && h.yMin === 0, s.id);
        break;
      case "dual-axis":
        assert.ok(hasRight(c) && !hasRight(h), s.id);
        break;
      case "cherry-window":
        assert.ok(h.series[0].values.length > c.series[0].values.length * 1.5, s.id);
        assert.deepEqual(h.series[0].values.slice(-1), c.series[0].values.slice(-1), s.id);
        break;
      case "cumulative": {
        const tot = c.series[0].values;
        const per = tot.map((v, i) => (i ? v - tot[i - 1] : v));
        assert.deepEqual(per, h.values, s.id);
        assert.ok(per.every((v, i) => i === 0 || v < per[i - 1]), `${s.id}: monthly figures should fall`);
        break;
      }
      case "uneven-intervals": {
        const years = c.labels.map(Number);
        const gaps = years.slice(1).map((y, i) => y - years[i]);
        assert.ok(new Set(gaps).size > 1, s.id);
        assert.deepEqual(h.x, years, s.id);
        // The per-year rate really is constant, as the reveal says.
        const rates = c.values.slice(1).map((v, i) => (v - c.values[i]) / gaps[i]);
        assert.equal(new Set(rates).size, 1, s.id);
        break;
      }
      case "area-scaling":
        assert.ok(c.sizeBy === "radius" && h.sizeBy === "area", s.id);
        break;
      case "part-whole":
        assert.ok(c.type === "pie" && sum(c.slices.map((x) => x.value)) !== 100 && h.yMax === 100, s.id);
        break;
      case "inverted-axis":
        assert.ok(c.invert && !h.invert, s.id);
        break;
      case "fair-chart":
        assert.deepEqual(c, h, s.id);
        assert.ok(!hasRight(c) && !c.invert && (c.type !== "bar" || (c.yMin ?? 0) === 0), s.id);
        break;
      default:
        assert.fail(`no check for ${s.lesson}`);
    }
  }
});

test("chart crimes: the numbers in the reveals add up", () => {
  const nps = chartById["nps-truncated"].chart;
  assert.equal((nps.values[0] - nps.yMin) / (nps.values[1] - nps.yMin), 4);
  assert.equal(Math.round((nps.values[0] / nps.values[1] - 1) * 100), 7);
  assert.equal(Math.round(10000 * (0.041 - 0.039)), 20);
  const ads = chartById["ads-dual-axis"].chart.series;
  assert.equal(ads[0].values.at(-1) / ads[0].values[0], 3);
  assert.equal(Math.round((ads[1].values.at(-1) / ads[1].values[0] - 1) * 100), 4);
  const pie = chartById["office-pie"].chart.slices;
  assert.equal(sum(pie.map((x) => x.value)), 145);
  assert.equal(Math.round((100 * 62) / 145), 43);
});

test("chart crimes: layout draws every chart inside its box", () => {
  for (const s of CHARTS) {
    for (const spec of [s.chart, s.honest]) for (const [width, height] of [[600, 320], [400, 300]]) {
      const L = layoutChart(spec, { width, height });
      const pts = [
        ...L.bars.flatMap((b) => [[b.x, b.y], [b.x + b.w, b.y + b.h]]),
        ...L.lines.flatMap((l) => l.points.map((p) => [p.x, p.y])),
        ...L.bubbles.flatMap((b) => [[b.cx - b.r, b.cy - b.r], [b.cx + b.r, b.cy + b.r]]),
        ...L.grid.map((g) => [L.plot.x0, g.y]),
      ];
      for (const [x, y] of pts) assert.ok(Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= width && y >= 0 && y <= height, `${s.id}: ${x},${y}`);
    }
  }
  // A cut axis really is cut: 41 on a 40-45 axis sits near the bottom.
  const L = layoutChart(chartById["nps-truncated"].chart);
  assert.ok(L.bars[0].h > 3.9 * L.bars[1].h && L.bars[0].h < 4.1 * L.bars[1].h);
  // Bubbles: radius scaling squares the area, area scaling doesn't.
  const r = layoutChart({ type: "bubbles", labels: ["a", "b"], values: [1, 2], sizeBy: "radius" }).bubbles;
  const a = layoutChart({ type: "bubbles", labels: ["a", "b"], values: [1, 2], sizeBy: "area" }).bubbles;
  assert.ok(Math.abs((r[1].r / r[0].r) ** 2 - 4) < 1e-9 && Math.abs((a[1].r / a[0].r) ** 2 - 2) < 1e-9);
  // Pie: the slices go all the way round.
  const p = layoutChart(chartById["office-pie"].chart).slices;
  assert.ok(Math.abs(sum(p.map((x) => x.sweep)) - 2 * Math.PI) < 1e-9);
  // Inverted: the bigger value is lower on the page... which is higher y.
  const inv = layoutChart(chartById["complaints-inverted"].chart).lines[0].points;
  assert.ok(inv.at(-1).y > inv[0].y);
  assert.equal(niceCeil(44), 50);
  assert.equal(niceCeil(0.3), 0.5);
  assert.equal(fmtValue(4.1, { suffix: "%", decimals: 2 }), "4.10%");
});

test("chart crimes: scoring and deals", () => {
  const s = chartById["nps-truncated"];
  assert.equal(scoreChart(s, 0).points, 100);
  assert.equal(scoreChart(s, HONEST_CHOICE).verdict, "Fooled");
  assert.equal(scoreChart(chartById["headcount-fair"], HONEST_CHOICE).points, 100);
  for (const seed of SEEDS) {
    const d = dealCharts(seed);
    assert.deepEqual(d, dealCharts(seed));
    assert.ok(unique(d) && d.length === ROUNDS_PER_GAME);
    assert.ok(d.some((id) => chartAnswer(chartById[id]) === HONEST_CHOICE), seed);
  }
});
