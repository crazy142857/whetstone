// Hub search and filters. Pure, so it's unit tested and the hub (a client
// component) only keeps the inputs in state. Sections are lib/games.js's
// SECTIONS; `played` is the set of game slugs with at least one saved game.

export const fold = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Every word typed must appear somewhere in the game's name, blurb, skill
// or pillar title (in any order), so "sql join" finds Join Explosion.
export function matches(game, section, query) {
  const words = fold(query).split(" ").filter(Boolean);
  if (!words.length) return true;
  const hay = ` ${fold([game.name, game.blurb, game.skill, section.title].join(" "))} `;
  return words.every((w) => hay.includes(w));
}

export function filterSections(sections, { query = "", pillar = "all", show = "all", played = new Set() } = {}) {
  return sections
    .filter((s) => pillar === "all" || s.pillar === pillar)
    .map((s) => ({
      ...s,
      games: s.games.filter(
        (g) =>
          matches(g, s, query) &&
          (show === "all" || (show === "new" ? !played.has(g.slug) : played.has(g.slug))),
      ),
    }))
    .filter((s) => s.games.length > 0);
}

export const countGames = (sections) => sections.reduce((n, s) => n + s.games.length, 0);
