// Every quiz game, one file each in lib/quiz/games/. A new quiz game is a
// file there plus a line here; its route (/<slug>), hub card, field-guide
// lessons, daily-puzzle rounds and stats come from this list.

import governance from "./games/governance.js";

export const QUIZZES = [governance];

export const QUIZ_BY_SLUG = Object.fromEntries(QUIZZES.map((q) => [q.slug, q]));

// Lessons from every quiz, with their game attached (ids are global).
export const QUIZ_LESSONS = Object.fromEntries(
  QUIZZES.flatMap((q) => Object.entries(q.lessons).map(([id, l]) => [id, { ...l, game: q.slug }])),
);

export const QUIZ_GAMES = Object.fromEntries(QUIZZES.map((q) => [q.slug, { name: q.name, href: `/${q.slug}` }]));
