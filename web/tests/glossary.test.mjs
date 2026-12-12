import test from "node:test";
import assert from "node:assert/strict";
import { GLOSSARY } from "../lib/glossary.js";
import { GAMES, PILLARS } from "../lib/games.js";

test("glossary: terms are unique, pillars and games exist, every pillar has terms", () => {
  assert.equal(new Set(GLOSSARY.map((t) => t.term.toLowerCase())).size, GLOSSARY.length);
  const pillars = new Set(PILLARS.map((p) => p.id));
  for (const t of GLOSSARY) {
    assert.ok(pillars.has(t.pillar), t.term);
    assert.ok(GAMES.some((g) => g.slug === t.game), `${t.term}: ${t.game}`);
    assert.ok(t.plain.length > 30 && t.plain.endsWith("."), t.term);
  }
  for (const p of PILLARS) assert.ok(GLOSSARY.some((t) => t.pillar === p.id), p.id);
});
