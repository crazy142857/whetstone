// Unit tests for the "Reading data" deck games and the shared lesson list:
// content is well-formed, every lesson is taught somewhere, deals are
// deterministic, scoring is right, and the numbers in the reveals add up.
import test from "node:test";
import assert from "node:assert/strict";
import { ALL_LESSONS, LESSON_GAMES, GUIDES, lessonsOf } from "../lib/lessons.js";
import { LESSONS as SEC } from "../lib/security/lessons.js";
import { DATA_LESSONS } from "../lib/data/lessons.js";
import { ROUNDS_PER_GAME } from "../lib/security/deck.js";
import { SCENARIOS as SPIN } from "../lib/spin/scenarios.js";
import { byId as spinById, answerOf, scoreSpin, dealSpin, HOLDS_UP_CHOICE } from "../lib/spin/score.js";

const SEEDS = Array.from({ length: 50 }, (_, i) => `s${i}`);
const unique = (list) => new Set(list).size === list.length;

test("lessons: one id space, every lesson's game is listed, every game has a guide", () => {
  const secIds = Object.keys(SEC);
  const dataIds = Object.keys(DATA_LESSONS);
  assert.deepEqual(secIds.filter((id) => dataIds.includes(id)), [], "lesson id used twice");
  assert.equal(Object.keys(ALL_LESSONS).length, secIds.length + dataIds.length);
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
