// Chart layout for Chart Crimes. Pure: turns a chart spec into positions in
// a width x height box, which components/Chart.js draws as SVG. The spec
// says exactly how to (mis)draw the data, so the scale is never "fixed"
// here: a bar chart with yMin 40 really starts at 40.
//
// Specs:
//  { type: "bar", labels, values, yMin?, yMax?, step?, format? }
//  { type: "line", labels, x?, series: [{ name, values, axis? }], yMin?, yMax?, step?,
//    rightMin?, rightMax?, rightStep?, invert?, format?, rightFormat? }
//  { type: "bubbles", labels, values, sizeBy: "radius" | "area", format? }
//  { type: "pie", slices: [{ label, value }], format? }
// format: { prefix?, suffix?, decimals? }

export function fmtValue(v, f = {}) {
  const d = f.decimals ?? 0;
  const n = Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  return `${f.prefix || ""}${n}${f.suffix || ""}`;
}

// The smallest "nice" number (1, 2, 2.5, 5 x 10^k) at or above x.
export function niceCeil(x) {
  if (x <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(x));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= x - 1e-9) return m * p;
  return 10 * p;
}

function ticks(min, max, step) {
  const out = [];
  for (let v = min; v <= max + step * 1e-6; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

export function layoutChart(spec, { width = 600, height = 320 } = {}) {
  const out = { grid: [], rightGrid: [], bars: [], lines: [], bubbles: [], slices: [], xLabels: [], legend: [], axisLine: null };
  const hasRight = spec.type === "line" && spec.series.some((s) => s.axis === "right");
  const compact = width < 500;
  // Legend items for multi-line charts, wrapped onto rows that fit the width.
  const legendItems = [];
  if (spec.type === "line" && spec.series.length > 1) {
    let x = 60;
    let row = 0;
    spec.series.forEach((s, si) => {
      const label = s.name + (s.axis === "right" ? " (right axis)" : hasRight ? " (left axis)" : "");
      const w = 20 + label.length * 7 + 24;
      if (x > 60 && x + w > width - 10) {
        row += 1;
        x = 60;
      }
      legendItems.push({ x, row, label, color: si });
      x += w;
    });
  }
  const legendRows = legendItems.length ? Math.max(...legendItems.map((l) => l.row)) + 1 : 0;
  const pieLegendRows = spec.type === "pie" && compact ? spec.slices.length : 0;
  const roomy = spec.type === "pie" || spec.type === "bubbles";
  const plot = {
    x0: roomy ? 20 : 60,
    x1: width - (hasRight ? 60 : 20),
    y0: 24 + legendRows * 16,
    y1: height - 34 - (pieLegendRows ? pieLegendRows * 20 - 20 : 0),
  };
  out.plot = plot;
  for (const l of legendItems) out.legend.push({ x: l.x, y: 18 + l.row * 16, label: l.label, color: l.color });
  const f = spec.format || {};

  if (spec.type === "bar" || spec.type === "line") {
    const all = spec.type === "bar" ? spec.values : spec.series.filter((s) => s.axis !== "right").flatMap((s) => s.values);
    const yMin = spec.yMin ?? 0;
    const yMax = spec.yMax ?? niceCeil(Math.max(...all));
    const step = spec.step ?? (yMax - yMin) / 4;
    const scale = (v, lo = yMin, hi = yMax) => {
      const t = (v - lo) / (hi - lo);
      return spec.invert ? plot.y0 + t * (plot.y1 - plot.y0) : plot.y1 - t * (plot.y1 - plot.y0);
    };
    out.scaleY = scale;
    for (const v of ticks(yMin, yMax, step)) out.grid.push({ y: scale(v), label: fmtValue(v, f), value: v });

    if (hasRight) {
      const rv = spec.series.filter((s) => s.axis === "right").flatMap((s) => s.values);
      const rMin = spec.rightMin ?? 0;
      const rMax = spec.rightMax ?? niceCeil(Math.max(...rv));
      const rStep = spec.rightStep ?? (rMax - rMin) / 4;
      for (const v of ticks(rMin, rMax, rStep)) out.rightGrid.push({ y: scale(v, rMin, rMax), label: fmtValue(v, spec.rightFormat || {}), value: v });
      out.rightRange = [rMin, rMax];
    }

    const n = spec.labels.length;
    if (spec.type === "bar") {
      const band = (plot.x1 - plot.x0) / n;
      const w = Math.min(70, band * 0.62);
      spec.values.forEach((v, i) => {
        const cx = plot.x0 + band * (i + 0.5);
        const top = scale(v);
        out.bars.push({ x: cx - w / 2, y: top, w, h: plot.y1 - top, value: v, valueLabel: fmtValue(v, f) });
        out.xLabels.push({ x: cx, y: plot.y1 + 22, label: spec.labels[i] });
      });
      out.axisLine = plot.y1;
    } else {
      const xs = spec.x || spec.labels.map((_, i) => i);
      const xMin = Math.min(...xs);
      const xMax = Math.max(...xs);
      const pad = 16;
      const sx = (x) => plot.x0 + pad + ((x - xMin) / (xMax - xMin || 1)) * (plot.x1 - plot.x0 - 2 * pad);
      // Thin the x labels so they don't collide (about 70px each).
      const every = Math.max(1, Math.ceil((n * 70) / (plot.x1 - plot.x0)));
      spec.labels.forEach((label, i) => {
        if (i % every === 0 || i === n - 1) out.xLabels.push({ x: sx(xs[i]), y: plot.y1 + 22, label });
      });
      const rr = out.rightRange;
      spec.series.forEach((s, si) => {
        const points = s.values.map((v, i) => ({
          x: sx(xs[i]),
          y: s.axis === "right" ? scale(v, rr[0], rr[1]) : scale(v),
          value: v,
        }));
        out.lines.push({ name: s.name, color: si, points });
      });
      out.axisLine = spec.invert ? plot.y0 : plot.y1;
    }
    return out;
  }

  if (spec.type === "bubbles") {
    const n = spec.values.length;
    const band = (plot.x1 - plot.x0) / n;
    const maxR = Math.min(band / 2 - 6, (plot.y1 - plot.y0) / 2);
    const top = Math.max(...spec.values);
    spec.values.forEach((v, i) => {
      const t = v / top;
      const r = maxR * (spec.sizeBy === "radius" ? t : Math.sqrt(t));
      const cx = plot.x0 + band * (i + 0.5);
      const cy = (plot.y0 + plot.y1) / 2 - 20;
      out.bubbles.push({ cx, cy, r, value: v, label: spec.labels[i], valueLabel: fmtValue(v, f), labelY: cy + maxR + 20 });
    });
    return out;
  }

  if (spec.type === "pie") {
    const total = spec.slices.reduce((s, x) => s + x.value, 0);
    const cx = (plot.x0 + plot.x1) / 2;
    const cy = (plot.y0 + plot.y1) / 2 + 6;
    const longest = Math.max(...spec.slices.map((x) => `${x.label} ${fmtValue(x.value, f)}`.length));
    const labelRoom = compact ? 0 : Math.min(140, longest * 7.5 + 20);
    const r = Math.min((plot.x1 - plot.x0) / 2 - labelRoom, (plot.y1 - plot.y0) / 2 - (compact ? 0 : 4));
    let a = -Math.PI / 2;
    for (const s of spec.slices) {
      const sweep = (s.value / total) * 2 * Math.PI;
      const a1 = a + sweep;
      const large = sweep > Math.PI ? 1 : 0;
      const p = (ang, rr = r) => [cx + rr * Math.cos(ang), cy + rr * Math.sin(ang)];
      const [x0, y0] = p(a);
      const [x1, y1] = p(a1);
      const mid = a + sweep / 2;
      const [lx, ly] = p(mid, r + 16);
      const k = out.slices.length;
      out.slices.push({
        legend: compact ? { x: plot.x0 + 40, y: plot.y1 + 28 + k * 20 } : null,
        d: `M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z`,
        label: `${s.label} ${fmtValue(s.value, f)}`,
        lx,
        ly: ly + 4,
        anchor: Math.cos(mid) > 0.2 ? "start" : Math.cos(mid) < -0.2 ? "end" : "middle",
        sweep,
      });
      a = a1;
    }
    out.total = total;
    return out;
  }
  throw new Error(`Unknown chart type: ${spec.type}`);
}
