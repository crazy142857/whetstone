// Spaced review of weak spots. Pure, so tests and the page agree.
//
// A lesson the player scored under MISS_SHARE on (in any game or the daily
// puzzle) goes on the review list, due the next day. A review round on it
// that scores RIGHT_POINTS or more counts as right: the second right in a
// row takes it off the list, the first pushes it back GAP_AFTER_RIGHT days.
// A wrong review starts it over, due the next day. Only lessons that some
// daily-pool round teaches can be reviewed (that's where the rounds come
// from); others are left out.
//
// State: { synced: ISO time of the newest game already read,
//          items: { lessonId: { due: "YYYY-MM-DD", right: 0|1 } } }

import { makeRng } from "../rng.js";
import { DAILY_POOL, roundKey } from "../daily.js";

export const MISS_SHARE = 0.6;
export const RIGHT_POINTS = 70;
export const RIGHTS_TO_CLEAR = 2;
export const GAP_AFTER_RIGHT = 3;
export const REVIEW_ROUNDS = 3;
// Games whose history doesn't feed the list: the review itself.
export const NOT_FED = new Set(["review"]);

export const emptyState = () => ({ synced: null, items: {} });

export function addDays(date, n) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

// The local YYYY-MM-DD of an ISO time.
export function localDate(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// lessonId -> [round keys] for every daily-pool scenario that teaches it.
export const LESSON_ROUNDS = (() => {
  const out = {};
  for (const [game, scenarios] of Object.entries(DAILY_POOL)) {
    for (const s of scenarios) if (s.lesson) (out[s.lesson] ||= []).push(roundKey(game, s.id));
  }
  return out;
})();
export const reviewable = (lesson) => Boolean(LESSON_ROUNDS[lesson]);

// Lessons missed in one saved game: share of points under MISS_SHARE.
export function missedLessons(record) {
  return Object.entries(record?.byLesson || {})
    .filter(([, l]) => l.rounds > 0 && l.points / (l.rounds * 100) < MISS_SHARE)
    .map(([id]) => id);
}

// Read saved games ({ slug: [records] }) newer than state.synced; each missed
// reviewable lesson is (re)scheduled for the day after that game.
export function syncMisses(state, gamesBySlug) {
  const items = { ...state.items };
  let synced = state.synced;
  const fresh = [];
  for (const [slug, list] of Object.entries(gamesBySlug)) {
    if (NOT_FED.has(slug)) continue;
    for (const g of list || []) if (g?.at && (!state.synced || g.at > state.synced)) fresh.push(g);
  }
  fresh.sort((a, b) => (a.at < b.at ? -1 : 1));
  for (const g of fresh) {
    for (const id of missedLessons(g)) {
      if (!reviewable(id)) continue;
      items[id] = { due: addDays(localDate(g.at), 1), right: 0 };
    }
    if (!synced || g.at > synced) synced = g.at;
  }
  return { synced, items };
}

// One review answer.
export function applyReview(state, lesson, points, date) {
  const items = { ...state.items };
  const cur = items[lesson];
  if (!cur) return state;
  if (points >= RIGHT_POINTS) {
    const right = cur.right + 1;
    if (right >= RIGHTS_TO_CLEAR) delete items[lesson];
    else items[lesson] = { due: addDays(date, GAP_AFTER_RIGHT), right };
  } else {
    items[lesson] = { due: addDays(date, 1), right: 0 };
  }
  return { ...state, items };
}

// Lessons due on `date`, oldest due first.
export function dueLessons(state, date) {
  return Object.entries(state.items)
    .filter(([id, it]) => it.due <= date && reviewable(id))
    .sort((a, b) => (a[1].due === b[1].due ? (a[0] < b[0] ? -1 : 1) : a[1].due < b[1].due ? -1 : 1))
    .map(([id]) => id);
}

// Lessons on the list but not due yet, with their dates.
export function upcoming(state, date) {
  return Object.entries(state.items)
    .filter(([id, it]) => it.due > date && reviewable(id))
    .map(([id, it]) => ({ id, ...it }))
    .sort((a, b) => (a.due < b.due ? -1 : 1));
}

// Today's review rounds: one round for each of the first REVIEW_ROUNDS due
// lessons, picked from the date so a reload deals the same.
export function reviewDeck(state, date) {
  return dueLessons(state, date)
    .slice(0, REVIEW_ROUNDS)
    .map((id) => makeRng(`review:${date}:${id}`).pick(LESSON_ROUNDS[id]));
}
