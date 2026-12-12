// Badges: small milestones worked out from this device's game history.
// Pure: histories is { slug: records[] } (the same shape as the paths use,
// plus "daily" and "review"). Nothing is stored; a badge is earned the
// moment the history shows it. Never take a badge away by changing a rule
// so it no longer holds for history people already have.

import { GAMES, pillarOfGame, PILLARS } from "./games.js";
import { PATHS, pathProgress } from "./paths.js";
import { longestStreak } from "./daily.js";

const SPECIAL = new Set(["daily", "review"]);
const games = (h) => Object.entries(h).filter(([slug, list]) => !SPECIAL.has(slug) && GAMES.some((g) => g.slug === slug) && list.length > 0);
const pillarsPlayed = (h) => new Set(games(h).map(([slug]) => pillarOfGame(slug)).filter(Boolean));
const roundsPlayed = (h) => Object.values(h).flat().reduce((n, r) => n + (r.rounds || 0), 0);
const anyPerfect = (h) => games(h).some(([, list]) => list.some((r) => r.rounds > 0 && r.perfect === r.rounds));
const dailyDays = (h) => (h.daily || []).filter((g) => g.date && !g.practice).map((g) => g.date);
const pathsDone = (h) => PATHS.filter((p) => pathProgress(p, h).done).length;
const reviewRounds = (h) => (h.review || []).reduce((n, r) => n + (r.perfect || 0), 0);

export const BADGES = [
  { id: "first-game", name: "First game", how: "Finish any game.", test: (h) => games(h).length > 0 },
  { id: "five-games", name: "Sampler", how: "Finish five different games.", test: (h) => games(h).length >= 5 },
  { id: "twenty-games", name: "Collector", how: "Finish twenty different games.", test: (h) => games(h).length >= 20 },
  { id: "perfect", name: "Flawless", how: "Get every round right in one game.", test: anyPerfect },
  { id: "rounds-100", name: "Hundred rounds", how: "Play 100 rounds in all.", test: (h) => roundsPlayed(h) >= 100 },
  { id: "pillars-6", name: "Explorer", how: "Play games from six different pillars.", test: (h) => pillarsPlayed(h).size >= 6 },
  { id: "pillars-all", name: "All-rounder", how: `Play games from all ${PILLARS.length} pillars.`, test: (h) => pillarsPlayed(h).size >= PILLARS.length },
  { id: "daily-first", name: "Coffee break", how: "Play a daily puzzle on its day.", test: (h) => dailyDays(h).length > 0 },
  { id: "streak-3", name: "Three in a row", how: "Play the daily puzzle three days running.", test: (h) => longestStreak(dailyDays(h)) >= 3 },
  { id: "streak-7", name: "Week streak", how: "Play the daily puzzle seven days running.", test: (h) => longestStreak(dailyDays(h)) >= 7 },
  { id: "path-1", name: "Pathfinder", how: "Finish a learning path.", test: (h) => pathsDone(h) >= 1 },
  { id: "path-3", name: "Trailblazer", how: "Finish three learning paths.", test: (h) => pathsDone(h) >= 3 },
  { id: "review-5", name: "Second look", how: "Get five weak-spot review rounds fully right.", test: (h) => reviewRounds(h) >= 5 },
];

export function badgeStatus(histories) {
  return BADGES.map(({ test, ...b }) => ({ ...b, earned: Boolean(test(histories)) }));
}
