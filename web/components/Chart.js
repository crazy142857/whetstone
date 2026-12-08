// A small SVG chart renderer for Chart Crimes. It draws exactly what the
// spec says, including the misleading choices (a y axis that doesn't start
// at zero, two y axes, bubbles sized by radius, an upside-down axis), so the
// same component draws the crime and the honest version. Pure layout is in
// lib/charts/layout.js and unit tested; this file only turns it into SVG.

"use client";

import { useEffect, useRef, useState } from "react";
import { layoutChart } from "@/lib/charts/layout";

const COLORS = ["var(--g0)", "var(--g1)", "var(--g2)", "var(--g3)"];

// Narrow screens get a narrower drawing (400 wide instead of 600), so the
// text isn't scaled down to a few pixels.
function useNarrow(ref) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 480));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return narrow;
}

export default function Chart({ spec, label }) {
  const ref = useRef(null);
  const narrow = useNarrow(ref);
  const W = narrow ? 400 : 600;
  const H = narrow ? 300 : 320;
  const L = layoutChart(spec, { width: W, height: H });
  return (
    <svg ref={ref} className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label || spec.title}>
      {L.grid.map((g, i) => (
        <g key={`g${i}`}>
          <line x1={L.plot.x0} x2={L.plot.x1} y1={g.y} y2={g.y} className="chart-grid" />
          <text x={L.plot.x0 - 8} y={g.y + 4} textAnchor="end" className="chart-tick">{g.label}</text>
        </g>
      ))}
      {L.rightGrid.map((g, i) => (
        <text key={`r${i}`} x={L.plot.x1 + 8} y={g.y + 4} textAnchor="start" className="chart-tick" style={{ fill: COLORS[1] }}>
          {g.label}
        </text>
      ))}
      {L.bars.map((b, i) => (
        <g key={`b${i}`}>
          <rect x={b.x} y={b.y} width={b.w} height={Math.max(0, b.h)} rx="3" style={{ fill: COLORS[0] }} />
          <text x={b.x + b.w / 2} y={b.y - 6} textAnchor="middle" className="chart-value">{b.valueLabel}</text>
        </g>
      ))}
      {L.lines.map((ln, i) => (
        <g key={`l${i}`}>
          <polyline points={ln.points.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" style={{ stroke: COLORS[ln.color] }} strokeWidth="3" strokeLinejoin="round" />
          {ln.points.map((p, j) => <circle key={j} cx={p.x} cy={p.y} r="3.5" style={{ fill: COLORS[ln.color] }} />)}
        </g>
      ))}
      {L.bubbles.map((b, i) => (
        <g key={`c${i}`}>
          <circle cx={b.cx} cy={b.cy} r={b.r} style={{ fill: COLORS[i % COLORS.length], opacity: 0.85 }} />
          <text x={b.cx} y={b.labelY} textAnchor="middle" className="chart-x">{b.label}</text>
          <text x={b.cx} y={b.labelY + 18} textAnchor="middle" className="chart-value">{b.valueLabel}</text>
        </g>
      ))}
      {L.slices.map((s, i) => (
        <g key={`s${i}`}>
          <path d={s.d} style={{ fill: COLORS[i % COLORS.length] }} stroke="var(--surface)" strokeWidth="2" />
          {s.legend ? (
            <>
              <rect x={s.legend.x} y={s.legend.y - 11} width="14" height="14" rx="3" style={{ fill: COLORS[i % COLORS.length] }} />
              <text x={s.legend.x + 22} y={s.legend.y} className="chart-value">{s.label}</text>
            </>
          ) : (
            <text x={s.lx} y={s.ly} textAnchor={s.anchor} className="chart-value">{s.label}</text>
          )}
        </g>
      ))}
      {L.xLabels.map((x, i) => (
        <text key={`x${i}`} x={x.x} y={x.y} textAnchor="middle" className="chart-x">{x.label}</text>
      ))}
      {L.axisLine && <line x1={L.plot.x0} x2={L.plot.x1} y1={L.axisLine} y2={L.axisLine} className="chart-axis" />}
      {L.legend.map((g, i) => (
        <g key={`k${i}`}>
          <rect x={g.x} y={g.y - 9} width="14" height="4" rx="2" style={{ fill: COLORS[g.color] }} />
          <text x={g.x + 20} y={g.y - 3} className="chart-tick">{g.label}</text>
        </g>
      ))}
    </svg>
  );
}
