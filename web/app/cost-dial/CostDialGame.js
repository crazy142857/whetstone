"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { byId, casesFor, confusion, dealDial, histogram, scoreDial } from "@/lib/costdial/engine";

const rm = (n) => `RM${n.toLocaleString("en-MY")}`;
const W = 600;
const H = 180;

function Histogram({ item, t, bestT }) {
  const { pos, neg } = histogram(item);
  const max = Math.max(...pos.map((p, i) => p + neg[i]));
  const bw = W / pos.length;
  const y = (n) => (n / max) * (H - 10);
  const x = (v) => (v / 100) * W;
  return (
    <svg className="dial-chart" viewBox={`0 0 ${W} ${H + 22}`} role="img" aria-label="How last month's cases scored">
      {pos.map((p, i) => (
        <g key={i}>
          <rect x={i * bw + 1} y={H - y(neg[i])} width={bw - 2} height={y(neg[i])} className="bar-neg" />
          <rect x={i * bw + 1} y={H - y(neg[i]) - y(p)} width={bw - 2} height={y(p)} className="bar-pos" />
        </g>
      ))}
      <line x1={0} x2={W} y1={H} y2={H} className="axis" />
      {[0, 25, 50, 75, 100].map((v) => (
        <text key={v} x={Math.min(W - 14, Math.max(14, x(v)))} y={H + 16} textAnchor="middle" className="tick">
          {(v / 100).toFixed(2)}
        </text>
      ))}
      <rect x={x(t)} y={0} width={W - x(t)} height={H} className="flag-zone" />
      <line x1={x(t)} x2={x(t)} y1={0} y2={H} className="dial-line" />
      {bestT !== undefined && <line x1={x(bestT)} x2={x(bestT)} y1={0} y2={H} className="dial-best" />}
    </svg>
  );
}

export function CostDialRound({ item, onScored, onNext, isLast }) {
  const [t, setT] = useState(50);
  const [result, setResult] = useState(null);
  const c = confusion(casesFor(item), t);

  const lock = () => {
    const res = scoreDial(item, t);
    setResult(res);
    onScored(res);
  };
  const nudge = (d) => !result && setT((v) => Math.min(100, Math.max(0, v + d)));
  const line = (cf) => `${cf.fp} × ${rm(item.costFP)} + ${cf.fn} × ${rm(item.costFN)}`;

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.source}</span>
        <p className="situation" style={{ marginTop: 10 }}>{item.situation}</p>
        <p className="muted" style={{ marginTop: 0 }}>{item.costNote}</p>
        <div className="dial-legend faint">
          <span><i className="key key-pos" /> really {item.positive}</span>
          <span><i className="key key-neg" /> not</span>
          <span>Shaded: flagged ({item.flag.toLowerCase()})</span>
        </div>
        <Histogram item={item} t={t} bestT={result ? result.bestT : undefined} />
        <div className="dial-controls">
          <button type="button" className="btn" onClick={() => nudge(-1)} disabled={Boolean(result)} aria-label="Lower the threshold">−</button>
          <input
            type="range"
            min={0}
            max={100}
            value={t}
            onChange={(e) => !result && setT(Number(e.target.value))}
            disabled={Boolean(result)}
            aria-label="Threshold"
            data-testid="dial"
          />
          <button type="button" className="btn" onClick={() => nudge(1)} disabled={Boolean(result)} aria-label="Raise the threshold">+</button>
          <strong className="num dial-value">{(t / 100).toFixed(2)}</strong>
        </div>
        <div className="matrix" data-testid="matrix">
          <div><span className="num">{c.tp}</span>caught</div>
          <div><span className="num">{c.fp}</span>false alarms</div>
          <div><span className="num">{c.fn}</span>missed</div>
          <div><span className="num">{c.tn}</span>rightly left alone</div>
        </div>
        <p className="faint" style={{ margin: "8px 0 0" }}>
          {c.tp + c.fp} flagged out of {item.n}; {c.tp + c.fp ? Math.round((100 * c.tp) / (c.tp + c.fp)) : 0}% of flags are real.
        </p>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>
              Move the line to the threshold with the lowest total cost: false alarms × {rm(item.costFP)} plus misses × {rm(item.costFN)}.
            </p>
            <button className="btn btn-primary" onClick={lock}>Lock in {(t / 100).toFixed(2)}</button>
            <div className="hint">The cost shows once you lock it in. Do the sums from the counts.</div>
          </div>
        ) : (
          <>
            <RoundResult points={result.points} verdict={result.verdict} onNext={onNext} isLast={isLast} />
            <div className="card explain">
              <p>
                <strong>Yours, {(t / 100).toFixed(2)}:</strong> {line(result.confusion)} = {rm(result.cost)}
              </p>
              {result.cost === result.best ? (
                <p>That&apos;s the cheapest line there is (the dashed line marks it).</p>
              ) : (
                <p>
                  <strong>Cheapest, {(result.bestT / 100).toFixed(2)}:</strong> {line(result.bestConfusion)} = {rm(result.best)}
                  {" "}(the dashed line).
                </p>
              )}
            </div>
            <LessonCard lesson={item.lesson} />
          </>
        )}
      </div>
    </div>
  );
}

const intro = (
  <>
    <p className="muted" style={{ margin: 0 }}>
      A model gives every case a score from 0 to 1. Someone still has to choose the line above which you act, and that
      choice decides what the model costs or saves. The right line depends on what each mistake costs and how common
      the real cases are, which is why it&apos;s rarely 0.50.
    </p>
    <div className="card">
      <ul>
        <li>Each round: last month&apos;s cases, scored by the model, with what really happened.</li>
        <li>Drag the line. The counts update as you go; the cost shows when you lock it in.</li>
        <li>100 points within 10% of the cheapest threshold, falling to 0 at twice the cost.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function CostDialGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="cost-dial"
      title="Cost Dial"
      skill="Data science and machine learning"
      intro={intro}
      deal={dealDial}
      getItem={getItem}
      Round={CostDialRound}
      challengeSeed={challengeSeed}
    />
  );
}
