// Lookups shared by QuizGame and the daily puzzle.
import { QUIZ_BY_SLUG } from "./index.js";

const cache = {};
export function quizItem(slug, id) {
  const byId = (cache[slug] ||= Object.fromEntries(QUIZ_BY_SLUG[slug].scenarios.map((s) => [s.id, { ...s, quiz: slug }])));
  return byId[id] || null;
}
