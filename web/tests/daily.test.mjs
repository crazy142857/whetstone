// The daily puzzle's deal and streaks.
import test from "node:test";
import assert from "node:assert/strict";
import { dailyDeck, dailyItem, dateKey, parseRoundKey, roundKey, streak, longestStreak, DAILY_POOL, DAILY_ROUNDS } from "../lib/daily.js";
import { ALL_LESSONS, LESSON_GAMES } from "../lib/lessons.js";
import { pillarOfGame } from "../lib/games.js";

const days = (start, n) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 0, start + i)).toISOString().slice(0, 10));

test("daily: same date, same deck; different dates differ; every round resolves", () => {
  const all = days(1, 365);
  const decks = new Set();
  for (const d of all) {
    const deck = dailyDeck(d);
    assert.deepEqual(deck, dailyDeck(d));
    assert.equal(deck.length, DAILY_ROUNDS);
    const games = deck.map((k) => parseRoundKey(k).game);
    assert.equal(new Set(games).size, DAILY_ROUNDS, `${d}: a game twice`);
    const pillars = games.map(pillarOfGame);
    const pillarCount = new Set(Object.keys(DAILY_POOL).map(pillarOfGame)).size;
    assert.equal(new Set(pillars).size, Math.min(DAILY_ROUNDS, pillarCount), `${d}: a pillar twice`);
    assert.ok(pillars.includes("ai-security"), `${d}: no AI security round`);
    for (const k of deck) {
      const item = dailyItem(k);
      assert.ok(item && item.id === k && LESSON_GAMES[item.game] && ALL_LESSONS[item.lesson], k);
    }
    decks.add(deck.join("|"));
  }
  assert.ok(decks.size > 360, "decks repeat too often");
  // Over a year, every game shows up plenty.
  const counts = {};
  for (const d of all) for (const k of dailyDeck(d)) counts[parseRoundKey(k).game] = (counts[parseRoundKey(k).game] || 0) + 1;
  // "Plenty" scales with the pool: at least 40% of a fair share.
  const fair = (all.length * DAILY_ROUNDS) / Object.keys(DAILY_POOL).length;
  for (const g of Object.keys(DAILY_POOL)) assert.ok(counts[g] > fair * 0.4, `${g}: ${counts[g]} of a fair ${fair.toFixed(0)}`);
});

test("daily: round keys round-trip, unknown keys resolve to nothing", () => {
  assert.deepEqual(parseRoundKey(roundKey("spin", "fraud-flag")), { game: "spin", id: "fraud-flag" });
  assert.equal(dailyItem("spin:nope"), null);
  assert.equal(dailyItem("nope:fraud-flag"), null);
  assert.equal(dateKey(new Date(2026, 11, 8, 23, 59)), "2026-12-08");
  assert.equal(dateKey(new Date(2026, 0, 5)), "2026-01-05");
});

test("daily: streaks count back from today, or from yesterday until today is played", () => {
  assert.equal(streak([], "2026-12-08"), 0);
  assert.equal(streak(["2026-12-08"], "2026-12-08"), 1);
  assert.equal(streak(["2026-12-06", "2026-12-07"], "2026-12-08"), 2);
  assert.equal(streak(["2026-12-06", "2026-12-07", "2026-12-08"], "2026-12-08"), 3);
  assert.equal(streak(["2026-12-05", "2026-12-07"], "2026-12-08"), 1);
  assert.equal(streak(["2026-12-05"], "2026-12-08"), 0);
  // Across a month and a year end.
  assert.equal(streak(["2026-11-30", "2026-12-01"], "2026-12-01"), 2);
  assert.equal(streak(["2025-12-31", "2026-01-01"], "2026-01-02"), 2);
  assert.equal(longestStreak(["2026-12-01", "2026-12-02", "2026-12-02", "2026-12-04", "2026-12-05", "2026-12-06"]), 3);
  assert.equal(longestStreak([]), 0);
});
