import { loadGames } from "./history.js";
import { PATH_GAMES } from "../paths.js";

// Every path game's saved records, for lib/paths.js.
export function loadPathHistories() {
  return Object.fromEntries(PATH_GAMES.map((g) => [g, loadGames(g)]));
}
