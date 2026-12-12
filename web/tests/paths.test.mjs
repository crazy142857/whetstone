// Learning paths: progress from saved game records.
import test from "node:test";
import assert from "node:assert/strict";
import { PATHS, PATH_GAMES, stepStatus, pathProgress, certificateRef } from "../lib/paths.js";
import { GAMES } from "../lib/games.js";

const at = (d) => `2026-12-0${d}T10:00:00.000Z`;

test("paths: every step names a live game (or the daily puzzle) and a known kind", () => {
  const live = new Set(GAMES.filter((g) => g.status === "live").map((g) => g.slug));
  for (const p of PATHS) {
    assert.ok(p.id && p.title && p.blurb && p.minutes > 0 && p.steps.length > 0, p.id);
    for (const s of p.steps) {
      assert.ok(live.has(s.game) || s.game === "daily", `${p.id}: ${s.game}`);
      assert.ok(["score", "levels", "accuracy", "days"].includes(s.kind), s.kind);
      assert.ok(s.goal.length > 10);
    }
  }
  assert.ok(PATH_GAMES.includes("injection") && PATH_GAMES.includes("spin"));
});

test("paths: score steps", () => {
  const step = { kind: "score", min: 600 };
  assert.equal(stepStatus(step, []).done, false);
  assert.equal(stepStatus(step, []).progress, 0);
  const s = stepStatus(step, [{ at: at(3), score: 700 }, { at: at(1), score: 300 }, { at: at(2), score: 650 }]);
  assert.equal(s.done, true);
  assert.equal(s.at, at(2), "the first time the bar was cleared");
  assert.equal(stepStatus(step, [{ at: at(1), score: 300 }]).progress, 0.5);
});

test("paths: codename levels, correlation accuracy, daily days", () => {
  const lv = { kind: "levels", min: 3 };
  const recs = [1, 2, 2, 3, 4].map((level, i) => ({ at: at(i + 1), level }));
  assert.equal(stepStatus(lv, recs).at, at(4));
  assert.equal(stepStatus(lv, recs.slice(0, 3)).done, false);
  const acc = { kind: "accuracy", rounds: 8, maxError: 0.15 };
  assert.equal(stepStatus(acc, [{ at: at(1), rounds: 5, avgError: 0.05 }]).done, false, "too short");
  assert.equal(stepStatus(acc, [{ at: at(1), rounds: 9, avgError: 0.2 }]).done, false, "too far off");
  assert.equal(stepStatus(acc, [{ at: at(2), rounds: 12, avgError: 0.12 }]).done, true);
  assert.ok(stepStatus(acc, [{ at: at(1), rounds: 9, avgError: 0.3 }]).progress < 0.6);
  const days = { kind: "days", min: 2 };
  const daily = [
    { at: at(1), date: "2026-12-01" },
    { at: at(2), date: "2026-12-01", practice: true },
    { at: at(3), date: "2026-12-03" },
  ];
  assert.equal(stepStatus(days, daily).at, at(3));
  assert.equal(stepStatus(days, daily.slice(0, 2)).done, false, "practice doesn't count");
});

test("paths: a path completes when its last step does", () => {
  const p = PATHS.find((x) => x.id === "reading-data");
  const none = pathProgress(p, {});
  assert.equal(none.done, false);
  assert.equal(none.progress, 0);
  const h = {
    spin: [{ at: at(1), score: 800 }],
    charts: [{ at: at(5), score: 600 }],
    correlation: [{ at: at(3), rounds: 10, avgError: 0.1 }],
    redraw: [{ at: at(4), score: 500 }],
  };
  const all = pathProgress(p, h);
  assert.equal(all.done, true);
  assert.equal(all.completedAt, at(5));
  assert.equal(all.progress, 1);
  const two = pathProgress(p, { ...h, charts: [{ at: at(5), score: 300 }] });
  assert.equal(two.done, false);
  assert.equal(two.doneSteps, 3);
  assert.ok(two.progress > 0.75 && two.progress < 1);
});

test("paths: certificate references are stable and depend on all three inputs", () => {
  const a = certificateRef("Mei Ling", "ai-safety", at(5));
  assert.match(a, /^WS-[0-9A-Z]{7}$/);
  assert.equal(a, certificateRef("  mei ling ", "ai-safety", at(5)));
  assert.notEqual(a, certificateRef("Mei Lin", "ai-safety", at(5)));
  assert.notEqual(a, certificateRef("Mei Ling", "reading-data", at(5)));
  assert.notEqual(a, certificateRef("Mei Ling", "ai-safety", at(6)));
});

test("paths: one path per pillar, covering only that pillar's live games", async () => {
  const { PILLAR_PATHS } = await import("../lib/paths.js");
  const { PILLARS, pillarOfGame } = await import("../lib/games.js");
  assert.deepEqual(PILLAR_PATHS.map((p) => p.pillar).sort(), PILLARS.map((p) => p.id).sort());
  for (const p of PILLAR_PATHS) {
    assert.ok(p.steps.length >= 4, p.id);
    for (const s of p.steps) assert.equal(pillarOfGame(s.game), p.pillar, `${p.id}: ${s.game}`);
    assert.equal(new Set(p.steps.map((s) => s.game)).size, p.steps.length, `${p.id}: no repeats`);
  }
  assert.equal(new Set(PATHS.map((p) => p.id)).size, PATHS.length, "path ids unique");
});
