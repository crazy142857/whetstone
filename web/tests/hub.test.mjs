// Hub search and filters.
import test from "node:test";
import assert from "node:assert/strict";
import { SECTIONS } from "../lib/games.js";
import { filterSections, countGames, matches, fold } from "../lib/hubFilter.js";

const live = SECTIONS.map((s) => ({ ...s, games: s.games.filter((g) => g.status === "live") })).filter((s) => s.games.length);
const names = (secs) => secs.flatMap((s) => s.games.map((g) => g.name));

test("hub: no filter shows every game", () => {
  assert.equal(countGames(filterSections(live)), countGames(live));
  assert.ok(countGames(live) >= 60);
});

test("hub: search matches name, blurb, skill and pillar, every word, any order", () => {
  assert.ok(names(filterSections(live, { query: "join" })).includes("Join Explosion"));
  assert.ok(names(filterSections(live, { query: "EXPLOSION join" })).includes("Join Explosion"));
  const vis = filterSections(live, { query: "visualisation" });
  assert.ok(vis.some((s) => s.pillar === "visualisation"), "pillar title matches");
  assert.equal(countGames(filterSections(live, { query: "zzzz nothing" })), 0);
  assert.equal(fold("  Café, SQL! "), "cafe sql");
  assert.ok(matches({ name: "A", blurb: "b", skill: "c" }, { title: "Data quality" }, "quality data"));
});

test("hub: pillar and played filters", () => {
  const q = filterSections(live, { pillar: "quality" });
  assert.equal(q.length, 1);
  assert.equal(q[0].pillar, "quality");
  const played = new Set(["spin", "joins"]);
  const done = names(filterSections(live, { show: "played", played }));
  assert.equal(done.length, 2);
  const fresh = countGames(filterSections(live, { show: "new", played }));
  assert.equal(fresh, countGames(live) - 2);
});
