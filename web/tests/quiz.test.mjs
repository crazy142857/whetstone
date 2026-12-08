// Every quiz game (lib/quiz/games/): content is well-formed, every lesson
// is taught, deals are deterministic, and no slug clashes with a fixed
// route under app/.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { QUIZZES, QUIZ_BY_SLUG } from "../lib/quiz/index.js";
import { answerOf, scoreQuiz, dealQuiz, NONE_CHOICE } from "../lib/quiz/engine.js";
import { PILLARS, GAMES } from "../lib/games.js";
import { ROUNDS_PER_GAME } from "../lib/security/deck.js";

const SEEDS = Array.from({ length: 30 }, (_, i) => `q${i}`);
const unique = (list) => new Set(list).size === list.length;
const fixedRoutes = readdirSync(new URL("../app", import.meta.url), { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("[")).map((d) => d.name);

test("quiz: slugs are unique and don't clash with fixed routes or other games", () => {
  assert.ok(unique(QUIZZES.map((q) => q.slug)));
  for (const q of QUIZZES) {
    assert.ok(/^[a-z][a-z-]+$/.test(q.slug), q.slug);
    assert.ok(!fixedRoutes.includes(q.slug), `${q.slug} clashes with app/${q.slug}`);
    assert.equal(GAMES.filter((g) => g.slug === q.slug).length, 1, q.slug);
    assert.ok(PILLARS.some((p) => p.id === q.pillar), `${q.slug}: pillar ${q.pillar}`);
  }
});

for (const q of QUIZZES) {
  test(`quiz ${q.slug}: content is well-formed and every lesson is taught`, () => {
    assert.ok(q.name && q.blurb.length > 40 && q.intro.length > 60 && q.how.length >= 2 && q.question, q.slug);
    assert.ok(Object.keys(q.lessons).length >= 3, "lessons");
    for (const [id, l] of Object.entries(q.lessons)) assert.ok(l.title && l.summary.length > 40 && l.defend.length > 20, id);
    assert.ok(q.scenarios.length >= 10, `${q.scenarios.length} scenarios`);
    assert.ok(unique(q.scenarios.map((s) => s.id)));
    for (const s of q.scenarios) {
      assert.ok(q.lessons[s.lesson], `${s.id}: lesson ${s.lesson}`);
      assert.ok(s.source && s.situation && s.why.length > 60, s.id);
      assert.ok(s.options.length >= 3 && s.options.length <= 4, s.id);
      assert.ok(unique(s.options.map((o) => o.t)), s.id);
      const rights = s.options.filter((o) => o.right).length;
      assert.ok(rights <= 1, s.id);
      if (rights === 0) assert.ok(q.noneLabel && q.lessons[s.lesson].fair, `${s.id}: no right option needs noneLabel and a fair lesson`);
      if (q.lessons[s.lesson].fair) assert.equal(rights, 0, `${s.id}: a fair-lesson round has nothing wrong`);
      for (const t of s.tables || (s.table ? [s.table] : [])) for (const r of t.rows) assert.equal(r.length, t.columns.length, s.id);
      if (s.tables) assert.ok(s.tables.every((t) => t.title), `${s.id}: several tables need titles`);
    }
    for (const id of Object.keys(q.lessons)) assert.ok(q.scenarios.some((s) => s.lesson === id), `lesson ${id} unused`);
    const places = new Set(q.scenarios.map(answerOf).filter((a) => a !== NONE_CHOICE));
    assert.ok(places.size >= 3, `${q.slug}: the right answer sits in too few positions (${[...places]})`);
  });

  test(`quiz ${q.slug}: scoring and deals`, () => {
    const s = q.scenarios[0];
    assert.equal(scoreQuiz(s, answerOf(s)).points, 100);
    for (const seed of SEEDS) {
      const d = dealQuiz(q, seed);
      assert.deepEqual(d, dealQuiz(q, seed));
      assert.ok(unique(d) && d.length === ROUNDS_PER_GAME);
      if (q.noneLabel) assert.ok(d.some((id) => answerOf(q.scenarios.find((x) => x.id === id)) === NONE_CHOICE), seed);
    }
  });
}

test("quiz: lookup by slug", () => {
  for (const q of QUIZZES) assert.equal(QUIZ_BY_SLUG[q.slug], q);
});
