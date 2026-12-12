// Round generation for Guess the Correlation+. Pure and seeded: the same
// (seed, round number) always gives the same round, so a challenge link
// replays exactly. Every number shown to the player (r, r without the
// outlier, per-group r, ...) is computed from the generated points, never
// assumed from the generator's settings.

import { makeRng } from "../rng.js";
import { pearson, spearman, quadraticFit, linearFit, diffs, mean, sd } from "./stats.js";

export const TRAP_KINDS = ["outlier", "simpson", "curve", "spurious"];

// More traps (v0.6.0), played only in practice ("More traps" and one kind
// at a time). They are NOT in TRAP_KINDS: the main game's roundKind deals
// from that list, and adding to it would change every challenge link.
export const MORE_TRAP_KINDS = ["range", "fan", "clusters", "lookalike"];

export const KIND_LABELS = {
  plain: "Straight read",
  outlier: "Outlier trap",
  simpson: "Simpson's paradox",
  curve: "Curve trap",
  spurious: "Spurious correlation",
  range: "Restricted range",
  fan: "Fan-shaped spread",
  clusters: "Clusters",
  lookalike: "Same r, different picture",
  mixed: "More traps",
};

const PLAIN_ROUNDS = 3;

// Which kind each round is. Rounds 1-3 are plain; after that a trap comes
// up with rising probability, never two in a row, and each trap kind is
// drawn from a shuffled bag so all four appear before any repeats.
export function roundKind(seed, index) {
  const rng = makeRng(`${seed}:plan`);
  let bag = [];
  let prevTrap = false;
  let kind = "plain";
  for (let i = 1; i <= index; i++) {
    const roll = rng.next();
    if (i <= PLAIN_ROUNDS || prevTrap) {
      kind = "plain";
    } else {
      const p = Math.min(0.55, 0.3 + 0.025 * (i - PLAIN_ROUNDS - 1));
      if (roll < p) {
        if (bag.length === 0) bag = rng.shuffle(TRAP_KINDS);
        kind = bag.pop();
      } else {
        kind = "plain";
      }
    }
    prevTrap = kind !== "plain";
  }
  return kind;
}

function correlatedCloud(rng, n, rho, { uniformX = false } = {}) {
  const pts = [];
  const k = Math.sqrt(Math.max(0, 1 - rho * rho));
  for (let i = 0; i < n; i++) {
    const x = uniformX ? rng.uniform(-1.7, 1.7) : rng.normal();
    pts.push({ x, y: rho * x + k * rng.normal() });
  }
  return pts;
}

const rOf = (pts) => pearson(pts.map((p) => p.x), pts.map((p) => p.y));

function plainRound(rng) {
  const n = rng.int(25, 120);
  const rho = rng.uniform(-0.97, 0.97);
  const points = correlatedCloud(rng, n, rho, { uniformX: rng.next() < 0.35 });
  return { points, reveal: {} };
}

function outlierRound(rng) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const n = rng.int(25, 50);
    const variant = rng.next() < 0.5 ? "creates" : "hides";
    const s = rng.sign();
    const rho = variant === "creates" ? rng.uniform(-0.12, 0.12) : s * rng.uniform(0.6, 0.85);
    const base = correlatedCloud(rng, n, rho);
    const xs = base.map((p) => p.x);
    const ys = base.map((p) => p.y);
    const k = rng.uniform(5, 8) + attempt * 0.2;
    const dir = variant === "creates" ? s : -s;
    const outlier = {
      x: mean(xs) + k * sd(xs),
      y: mean(ys) + dir * k * sd(ys),
      hl: true,
    };
    const rWithout = rOf(base);
    const points = [...base, outlier];
    const r = rOf(points);
    if (Math.abs(r - rWithout) < 0.35) continue;
    // Put the outlier at a random position so it isn't always drawn last.
    const at = rng.int(0, base.length);
    points.splice(at, 0, points.pop());
    return {
      variant,
      points,
      reveal: {
        rWithout,
        rho: spearman(points.map((p) => p.x), points.map((p) => p.y)),
        n: points.length,
      },
    };
  }
  throw new Error("outlier round: no layout found");
}

function simpsonRound(rng) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const groups = rng.int(3, 4);
    const s = rng.sign();
    const d = rng.uniform(2.6, 3.6);
    const w = rng.uniform(0.6, 0.85);
    const points = [];
    for (let g = 0; g < groups; g++) {
      const cx = g * d + rng.uniform(-0.3, 0.3);
      const cy = s * g * d + rng.uniform(-0.3, 0.3);
      const m = rng.int(12, 20);
      for (let i = 0; i < m; i++) {
        const dx = rng.normal();
        points.push({
          x: cx + dx,
          y: cy - s * w * dx + Math.sqrt(1 - w * w) * rng.normal(),
          g,
        });
      }
    }
    const r = rOf(points);
    const groupR = [];
    for (let g = 0; g < groups; g++) groupR.push(rOf(points.filter((p) => p.g === g)));
    if (Math.sign(r) !== s || Math.abs(r) < 0.3) continue;
    if (groupR.some((gr) => Math.sign(gr) !== -s || Math.abs(gr) < 0.35)) continue;
    return { points: rng.shuffle(points), reveal: { groupR } };
  }
  throw new Error("simpson round: no layout found");
}

function curveRound(rng) {
  const variant = rng.pick(["u", "cap", "ring"]);
  for (let attempt = 0; attempt < 100; attempt++) {
    const n = rng.int(40, 90);
    const points = [];
    if (variant === "ring") {
      for (let i = 0; i < n; i++) {
        const t = rng.uniform(0, 2 * Math.PI);
        const rad = 1 + 0.06 * rng.normal();
        points.push({ x: rad * Math.cos(t), y: rad * Math.sin(t) });
      }
    } else {
      const sign = variant === "u" ? 1 : -1;
      const noise = rng.uniform(0.03, 0.09);
      for (let i = 0; i < n; i++) {
        const x = rng.uniform(-1, 1);
        points.push({ x, y: sign * x * x + noise * rng.normal() });
      }
    }
    const r = rOf(points);
    if (Math.abs(r) > 0.12) continue;
    const reveal = {};
    if (variant !== "ring") {
      const fit = quadraticFit(points.map((p) => p.x), points.map((p) => p.y));
      reveal.curve = fit.coef;
      reveal.curveR2 = fit.r2;
    }
    return { variant, points, reveal };
  }
  throw new Error("curve round: no layout found");
}

// Made-up series, all invented for the game. `trend` is the direction the
// series drifts over time.
const SERIES = [
  { name: "Oat milk sold (million L)", base: 40, step: 3.2, trend: 1 },
  { name: "Drone pilot licences issued (k)", base: 12, step: 1.1, trend: 1 },
  { name: "Podcast episodes released (k)", base: 80, step: 9, trend: 1 },
  { name: "Bubble tea shops in town", base: 30, step: 4, trend: 1 },
  { name: "Marathon finishers (k)", base: 18, step: 0.9, trend: 1 },
  { name: "Fax machines in use (k)", base: 900, step: 38, trend: -1 },
  { name: "Library late fees collected ($k)", base: 260, step: 9, trend: -1 },
  { name: "Landline phone bills mailed (k)", base: 500, step: 21, trend: -1 },
  { name: "Smart-fridge sales (k)", base: 5, step: 0.8, trend: 1 },
  { name: "Cassette tapes sold (k)", base: 350, step: 14, trend: -1 },
];

function makeSeries(rng, def, years) {
  const noise = def.step * rng.uniform(0.9, 1.6);
  const out = [];
  for (let t = 0; t < years; t++) {
    out.push(Math.max(0, def.base + def.trend * def.step * t + noise * rng.normal()));
  }
  return out;
}

function spuriousRound(rng) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const [a, b] = rng.shuffle(SERIES);
    const years = rng.int(14, 22);
    const start = rng.int(1996, 2004);
    const A = makeSeries(rng, a, years);
    const B = makeSeries(rng, b, years);
    const r = pearson(A, B);
    const rDiff = pearson(diffs(A), diffs(B));
    if (Math.abs(r) < 0.75 || Math.abs(rDiff) > 0.25) continue;
    return {
      points: A.map((x, i) => ({ x, y: B[i] })),
      labels: { x: a.name, y: b.name },
      reveal: { years: A.map((_, i) => start + i), A, B, rDiff },
    };
  }
  throw new Error("spurious round: no layout found");
}


// Restricted range: the whole population has a clear trend, but the data
// only holds the people who got past a cut-off on x.
const RANGE_STORIES = [
  { x: "Interview score", y: "Rating after a year", who: "people who were hired" },
  { x: "Entrance test score", y: "First-year grade", who: "students who were admitted" },
  { x: "Credit score", y: "Months repaid on time", who: "customers who were approved" },
  { x: "Trial-week sales", y: "Sales in month six", who: "reps who were kept on" },
];

function rangeRound(rng) {
  const story = rng.pick(RANGE_STORIES);
  for (let attempt = 0; attempt < 100; attempt++) {
    const n = rng.int(140, 200);
    const rho = rng.uniform(0.7, 0.88);
    const all = correlatedCloud(rng, n, rho);
    const share = rng.uniform(0.2, 0.3);
    const sorted = all.map((p) => p.x).sort((a, b) => a - b);
    const cut = sorted[Math.floor(n * (1 - share))];
    const shown = all.filter((p) => p.x >= cut);
    const hidden = all.filter((p) => p.x < cut);
    const rFull = rOf(all);
    const r = rOf(shown);
    if (shown.length < 28 || rFull - r < 0.35) continue;
    return {
      points: shown,
      labels: { x: story.x, y: story.y },
      reveal: { rFull, hidden, who: story.who, shown: shown.length, total: n },
    };
  }
  throw new Error("range round: no layout found");
}

// Fan: one trend, but the scatter around it widens as x grows.
const spreadOf = (pts, a, b) => sd(pts.map((p) => p.y - (a + b * p.x)));

function fanRound(rng) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const n = rng.int(60, 110);
    const b = rng.sign() * rng.uniform(0.6, 1.2);
    const k = rng.uniform(0.6, 1.1);
    const points = [];
    for (let i = 0; i < n; i++) {
      const x = rng.uniform(0, 1);
      points.push({ x, y: b * x + (0.03 + k * x) * rng.normal() });
    }
    const r = rOf(points);
    if (Math.abs(r) < 0.3 || Math.abs(r) > 0.85) continue;
    const low = points.filter((p) => p.x < 1 / 3);
    const high = points.filter((p) => p.x > 2 / 3);
    if (low.length < 8 || high.length < 8) continue;
    const { a, b: slope } = linearFit(points.map((p) => p.x), points.map((p) => p.y));
    const spreadLow = spreadOf(low, a, slope);
    const spreadHigh = spreadOf(high, a, slope);
    if (spreadHigh / spreadLow < 3) continue;
    return { points, reveal: { spreadLow, spreadHigh, ratio: spreadHigh / spreadLow } };
  }
  throw new Error("fan round: no layout found");
}

// Clusters: two groups with no trend inside either, placed apart, so the
// pooled r is really the gap between the groups.
function clustersRound(rng) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const s = rng.sign();
    const d = rng.uniform(3.5, 5);
    const points = [];
    for (let g = 0; g < 2; g++) {
      const m = rng.int(18, 35);
      const rho = rng.uniform(-0.1, 0.1);
      for (const p of correlatedCloud(rng, m, rho)) points.push({ x: p.x + g * d, y: p.y + s * g * d * rng.uniform(0.8, 1.2), g });
    }
    const r = rOf(points);
    const groupR = [0, 1].map((g) => rOf(points.filter((p) => p.g === g)));
    if (Math.abs(r) < 0.6 || Math.sign(r) !== s) continue;
    if (groupR.some((gr) => Math.abs(gr) > 0.2)) continue;
    return { points: rng.shuffle(points), reveal: { groupR } };
  }
  throw new Error("clusters round: no layout found");
}

// Same r, different picture (after Anscombe's quartet). y is built as
// r * x + sqrt(1 - r^2) * u, with x and u standardised and u made
// uncorrelated with x, so every shape has exactly the same r.
export const LOOKALIKE_SHAPES = ["cloud", "curve", "outlier", "bands"];
export const SHAPE_LABELS = { cloud: "An ordinary cloud", curve: "A curve", outlier: "A line and one stray point", bands: "Two bands" };

function standardise(v) {
  const m = mean(v);
  const c = v.map((x) => x - m);
  const norm = Math.sqrt(c.reduce((s, x) => s + x * x, 0)) || 1;
  return c.map((x) => x / norm);
}

function shapeU(rng, shape, xs) {
  const n = xs.length;
  if (shape === "cloud") return xs.map(() => rng.normal());
  if (shape === "curve") return xs.map((x) => x * x + 0.0015 * rng.normal());
  if (shape === "bands") {
    const side = xs.map(() => (rng.next() < 0.5 ? 1 : -1));
    return side.map((b) => b + 0.08 * rng.normal());
  }
  // outlier: one point carries all the leftover variation.
  const at = rng.int(Math.floor(n * 0.3), Math.floor(n * 0.7));
  return xs.map((_, i) => (i === at ? 1 : 0) + 0.004 * rng.normal());
}

function exactShape(rng, xs, r, shape) {
  const x0 = standardise(xs);
  let u = standardise(shapeU(rng, shape, x0));
  const dot = u.reduce((s, v, i) => s + v * x0[i], 0);
  u = standardise(u.map((v, i) => v - dot * x0[i]));
  const k = Math.sqrt(1 - r * r);
  return x0.map((x, i) => ({ x: x * 10, y: (r * x + k * u[i]) * 10 }));
}

function lookalikeRound(rng) {
  const n = rng.int(30, 55);
  const target = rng.sign() * rng.uniform(0.5, 0.85);
  const xs = Array.from({ length: n }, () => rng.uniform(-1.7, 1.7));
  const shape = rng.pick(["curve", "outlier", "bands"]);
  const points = exactShape(rng, xs, target, shape);
  const companions = LOOKALIKE_SHAPES.filter((s) => s !== shape).map((s) => {
    const pts = exactShape(rng, xs, target, s);
    return { shape: s, points: pts, r: rOf(pts) };
  });
  return { variant: shape, points, reveal: { companions } };
}

const GENERATORS = {
  plain: plainRound,
  outlier: outlierRound,
  simpson: simpsonRound,
  curve: curveRound,
  spurious: spuriousRound,
  range: rangeRound,
  fan: fanRound,
  clusters: clustersRound,
  lookalike: lookalikeRound,
};

// Round `index` (1-based) of the game with this seed. Pass `kind` to force
// one (used by tests and the practice picker).
export function makeRound(seed, index, kind = roundKind(seed, index)) {
  const rng = makeRng(`${seed}:round:${index}:${kind}`);
  const made = GENERATORS[kind](rng);
  const points = made.points;
  return {
    index,
    kind,
    variant: made.variant ?? null,
    points,
    labels: made.labels ?? null,
    r: rOf(points),
    reveal: made.reveal,
  };
}
