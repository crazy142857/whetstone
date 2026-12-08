// Unit tests for the newer AI security games and the OWASP map.
import test from "node:test";
import assert from "node:assert/strict";
import { LESSONS, SECURITY_GAMES, lessonsFor } from "../lib/security/lessons.js";
import { OWASP_RISKS, LESSON_OWASP, BEYOND_OWASP, coverage } from "../lib/security/owasp.js";
import { ALL_LESSONS } from "../lib/lessons.js";
import { QUIZZES } from "../lib/quiz/index.js";
import { ROUNDS_PER_GAME } from "../lib/security/deck.js";
import { SCENARIOS as HAL } from "../lib/hallucination/scenarios.js";
import { byId as halById, badLines, scoreSummary, dealHallucination } from "../lib/hallucination/score.js";

const SEEDS = Array.from({ length: 50 }, (_, i) => `s${i}`);
const unique = (list) => new Set(list).size === list.length;

test("owasp: every AI security lesson maps to a real risk, and nothing else is mapped", () => {
  const ids = new Set(OWASP_RISKS.map((r) => r.id));
  assert.equal(ids.size, 10);
  for (const id of Object.keys(LESSONS)) assert.ok(ids.has(LESSON_OWASP[id]), `${id} has no OWASP risk`);
  for (const q of QUIZZES.filter((x) => x.pillar === "ai-security")) {
    for (const id of Object.keys(q.lessons)) assert.ok(ids.has(LESSON_OWASP[id]) || BEYOND_OWASP.has(id), `${q.slug}: ${id} has no OWASP risk`);
  }
  for (const id of Object.keys(LESSON_OWASP)) assert.ok(ALL_LESSONS[id], `${id} is mapped but isn't a lesson`);
  for (const id of BEYOND_OWASP) assert.ok(ALL_LESSONS[id] && !LESSON_OWASP[id], id);
  // Every one of the ten risks is taught somewhere.
  for (const [risk, lessons] of Object.entries(coverage())) assert.ok(lessons.length > 0, `${risk} has no lesson`);
});

test("hallucination hunt: scenarios are well-formed and cover every lesson", () => {
  assert.ok(SECURITY_GAMES.hallucination);
  assert.ok(unique(HAL.map((s) => s.id)));
  assert.ok(HAL.length >= ROUNDS_PER_GAME + 4);
  for (const s of HAL) {
    assert.equal(LESSONS[s.lesson]?.game, "hallucination", s.id);
    assert.ok(s.task && s.source.title && s.source.paras.length >= 3 && s.summary.length >= 3, s.id);
    const bad = badLines(s);
    if (s.lesson === "faithful") assert.equal(bad.length, 0, s.id);
    else {
      assert.ok(bad.length >= 1, s.id);
      // The round's lesson is one of its bad lines' lessons.
      assert.ok(bad.some((i) => s.summary[i].bad === s.lesson), s.id);
    }
    for (const i of bad) {
      assert.equal(LESSONS[s.summary[i].bad]?.game, "hallucination", `${s.id} line ${i}`);
      assert.ok(s.summary[i].why.length > 30, `${s.id} line ${i}`);
    }
    // A supported line never carries a why (the reveal would show it).
    for (const l of s.summary) if (!l.bad) assert.equal(l.why, undefined, s.id);
  }
  for (const l of lessonsFor("hallucination")) {
    assert.ok(HAL.some((s) => s.lesson === l.id || s.summary.some((x) => x.bad === l.id)), l.id);
  }
});

test("hallucination hunt: invented numbers really aren't in the source", () => {
  for (const s of HAL) {
    const src = s.source.paras.join(" ");
    for (const l of s.summary.filter((x) => x.bad === "invented-detail")) {
      const nums = l.t.match(/\d[\d,.]*/g) || [];
      const words = l.t.toLowerCase().match(/[a-z]+-year|\b\d+ [a-z]+/g) || [];
      assert.ok(nums.some((n) => !src.includes(n)) || words.some((w) => !src.toLowerCase().includes(w)), `${s.id}: "${l.t}"`);
    }
  }
});

test("hallucination hunt: scoring", () => {
  const s = halById["safety-guidance"]; // lines 1 and 3 are bad
  assert.deepEqual(badLines(s), [1, 3]);
  assert.equal(scoreSummary(s, [1, 3]).points, 100);
  assert.equal(scoreSummary(s, [1]).points, 50);
  assert.equal(scoreSummary(s, [1, 3, 0]).points, 75);
  assert.equal(scoreSummary(s, []).verdict, "It got past you");
  const ok = halById.minutes;
  assert.equal(scoreSummary(ok, []).points, 100);
  assert.equal(scoreSummary(ok, [0]).verdict, "False alarm");
});

test("hallucination hunt: deals are deterministic and include a faithful summary", () => {
  for (const seed of SEEDS) {
    const d = dealHallucination(seed);
    assert.deepEqual(d, dealHallucination(seed));
    assert.equal(d.length, ROUNDS_PER_GAME);
    assert.ok(unique(d));
    assert.ok(d.some((id) => badLines(halById[id]).length === 0), seed);
  }
});

import { SCENARIOS as INS, CHOICES as INS_CHOICES } from "../lib/install/scenarios.js";
import { byId as insById, scoreInstall, dealInstall } from "../lib/install/score.js";

test("install or not: scenarios are well-formed and cover every lesson", () => {
  assert.ok(SECURITY_GAMES.install);
  assert.ok(unique(INS.map((s) => s.id)));
  assert.ok(INS.length >= ROUNDS_PER_GAME + 4);
  for (const s of INS) {
    assert.equal(LESSONS[s.lesson]?.game, "install", s.id);
    assert.ok(INS_CHOICES.includes(s.answer), s.id);
    assert.ok(s.who && s.want && s.item.kind && s.item.name && s.item.facts.length >= 3 && s.why.length > 60, s.id);
    if (s.lesson === "trusted-source") assert.equal(s.answer, "install", s.id);
    else assert.notEqual(s.answer, "install", s.id);
  }
  for (const l of lessonsFor("install")) assert.ok(INS.some((s) => s.lesson === l.id), l.id);
});

test("install or not: scoring never rewards installing something risky", () => {
  for (const s of INS) {
    assert.equal(scoreInstall(s, s.answer).points, 100);
    if (s.answer !== "install") assert.equal(scoreInstall(s, "install").points, 0, s.id);
  }
  assert.equal(scoreInstall(insById["official-sdk"], "check").verdict, "Safe, but in the way");
});

test("install or not: deals are deterministic and include every answer", () => {
  for (const seed of SEEDS) {
    const d = dealInstall(seed);
    assert.deepEqual(d, dealInstall(seed));
    assert.ok(unique(d) && d.length === ROUNDS_PER_GAME);
    for (const a of INS_CHOICES) assert.ok(d.some((id) => insById[id].answer === a), `${seed} ${a}`);
  }
});
