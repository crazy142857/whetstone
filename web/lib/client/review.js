// The review list in localStorage, kept in step with every game's history.
import { emptyState, syncMisses } from "@/lib/review/schedule";

const KEY = "whetstone:review";
const GAMES_KEY = /^whetstone:(.+):games$/;

export function loadReview() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const s = raw ? JSON.parse(raw) : null;
    return s && typeof s === "object" && s.items ? s : emptyState();
  } catch {
    return emptyState();
  }
}

export function saveReview(state) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Not saved; the list is rebuilt from history only for new games.
  }
}

function allGames() {
  const out = {};
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      const m = k && k.match(GAMES_KEY);
      if (!m) continue;
      const list = JSON.parse(window.localStorage.getItem(k) || "[]");
      if (Array.isArray(list)) out[m[1]] = list;
    }
  } catch {
    // Whatever was read so far.
  }
  return out;
}

// Read any games finished since the last sync, save and return the list.
export function syncReview() {
  const next = syncMisses(loadReview(), allGames());
  saveReview(next);
  return next;
}
