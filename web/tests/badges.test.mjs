import test from "node:test";
import assert from "node:assert/strict";
import { BADGES, badgeStatus } from "../lib/badges.js";
import { GAMES, PILLARS } from "../lib/games.js";

const rec = (o = {}) => ({ at: "2026-12-01T10:00:00.000Z", rounds: 8, perfect: 2, score: 500, maxScore: 800, byLesson: {}, ...o });
const earned = (h) => badgeStatus(h).filter((b) => b.earned).map((b) => b.id);

test("badges: ids are unique and none is earned with no history", () => {
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
  assert.deepEqual(earned({}), []);
});

test("badges: games, pillars, perfect, rounds", () => {
  const one = GAMES[0].slug;
  assert.deepEqual(earned({ [one]: [rec()] }), ["first-game"]);
  assert.ok(earned({ [one]: [rec({ perfect: 8 })] }).includes("perfect"));
  const perPillar = Object.fromEntries(PILLARS.map((p) => [GAMES.find((g) => g.pillar === p.id).slug, [rec({ rounds: 9 })]]));
  const e = earned(perPillar);
  for (const id of ["five-games", "pillars-6", "pillars-all", "rounds-100"]) assert.ok(e.includes(id), id);
  // Unknown slugs and the daily/review lists don't count as games.
  assert.deepEqual(earned({ "not-a-game": [rec()], review: [rec()] }), []);
});

test("badges: daily streaks and review rounds", () => {
  const days = ["2026-12-01", "2026-12-02", "2026-12-03"].map((date) => rec({ date }));
  const e = earned({ daily: days });
  assert.ok(e.includes("daily-first") && e.includes("streak-3") && !e.includes("streak-7"));
  assert.ok(!earned({ daily: [rec({ date: "2026-12-01", practice: true })] }).includes("daily-first"));
  assert.ok(earned({ review: [rec({ perfect: 3 }), rec({ perfect: 2 })] }).includes("review-5"));
});
