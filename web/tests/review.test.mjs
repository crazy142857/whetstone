import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LESSON_ROUNDS, emptyState, syncMisses, applyReview, dueLessons, reviewDeck, missedLessons, upcoming, addDays, REVIEW_ROUNDS,
} from "../lib/review/schedule.js";
import { dailyItem } from "../lib/daily.js";
import { ALL_LESSONS } from "../lib/lessons.js";

const at = (date) => `${date}T10:00:00.000Z`;
const [L1, L2, L3, L4] = Object.keys(LESSON_ROUNDS);

test("review: every reviewable lesson's rounds exist and teach it", () => {
  assert.ok(Object.keys(LESSON_ROUNDS).length > 100);
  for (const [id, keys] of Object.entries(LESSON_ROUNDS)) {
    assert.ok(ALL_LESSONS[id], `lesson ${id} is in the field guide`);
    for (const k of keys) assert.equal(dailyItem(k)?.lesson, id, k);
  }
});

test("review: a lesson under 60% is a miss, 60% or more isn't", () => {
  assert.deepEqual(missedLessons({ byLesson: { a: { rounds: 2, points: 110 }, b: { rounds: 2, points: 120 } } }), ["a"]);
});

test("review: misses are due the day after, and each game is read once", () => {
  const games = { spin: [{ at: at("2026-12-01"), byLesson: { [L1]: { rounds: 1, points: 0 }, [L2]: { rounds: 1, points: 100 } } }] };
  const s = syncMisses(emptyState(), games);
  assert.deepEqual(s.items, { [L1]: { due: addDays(s.items[L1].due, 0), right: 0 } });
  assert.equal(s.items[L1].due > "2026-12-01", true);
  assert.deepEqual(dueLessons(s, "2026-12-01"), []);
  assert.deepEqual(dueLessons(s, "2026-12-05"), [L1]);
  // Reading again changes nothing; a right answer then isn't undone.
  const r = applyReview(s, L1, 100, "2026-12-05");
  assert.deepEqual(syncMisses(r, games), r);
  // The review's own history never feeds the list.
  const own = syncMisses(emptyState(), { review: [{ at: at("2026-12-02"), byLesson: { [L3]: { rounds: 1, points: 0 } } }] });
  assert.deepEqual(own.items, {});
});

test("review: two rights in a row clear it, a wrong one starts over", () => {
  let s = { synced: null, items: { [L1]: { due: "2026-12-05", right: 0 } } };
  s = applyReview(s, L1, 100, "2026-12-05");
  assert.deepEqual(s.items[L1], { due: "2026-12-08", right: 1 });
  assert.deepEqual(upcoming(s, "2026-12-05").map((x) => x.id), [L1]);
  s = applyReview(s, L1, 0, "2026-12-08");
  assert.deepEqual(s.items[L1], { due: "2026-12-09", right: 0 });
  s = applyReview(s, L1, 70, "2026-12-09");
  s = applyReview(s, L1, 100, "2026-12-12");
  assert.equal(s.items[L1], undefined);
});

test("review: the deck is up to three rounds, oldest due first, the same on reload", () => {
  const s = { synced: null, items: {
    [L1]: { due: "2026-12-04", right: 0 }, [L2]: { due: "2026-12-02", right: 0 },
    [L3]: { due: "2026-12-03", right: 1 }, [L4]: { due: "2026-12-01", right: 0 },
    "not-a-lesson": { due: "2026-12-01", right: 0 },
  } };
  assert.deepEqual(dueLessons(s, "2026-12-05"), [L4, L2, L3, L1]);
  const deck = reviewDeck(s, "2026-12-05");
  assert.equal(deck.length, REVIEW_ROUNDS);
  assert.deepEqual(deck.map((k) => dailyItem(k).lesson), [L4, L2, L3]);
  assert.deepEqual(reviewDeck(s, "2026-12-05"), deck);
});
