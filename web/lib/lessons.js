// Every lesson Whetstone's deck games teach, from both field guides. The
// two lesson lists share one id space: tests/unit checks that no id is used
// twice. DeckGame, the field guide and the stats page read from here.

import { LESSONS as SECURITY_LESSONS, SECURITY_GAMES } from "./security/lessons.js";
import { DATA_LESSONS, DATA_GAMES } from "./data/lessons.js";

export const ALL_LESSONS = { ...SECURITY_LESSONS, ...DATA_LESSONS };
export const LESSON_GAMES = { ...SECURITY_GAMES, ...DATA_GAMES };

// The field guide's two parts, in order.
export const GUIDES = [
  { id: "ai", title: "AI security", games: SECURITY_GAMES, lessons: SECURITY_LESSONS },
  { id: "data", title: "Reading data", games: DATA_GAMES, lessons: DATA_LESSONS },
];

export function lessonsOf(game) {
  return Object.entries(ALL_LESSONS)
    .filter(([, l]) => l.game === game)
    .map(([id, l]) => ({ id, ...l }));
}
