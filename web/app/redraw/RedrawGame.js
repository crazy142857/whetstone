"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import Chart from "@/components/Chart";
import { byId, dealRedraw, isScored, rightChoices, scoreRedraw, specFor, startChoices } from "@/lib/redraw/engine";

export function RedrawRound({ item, onScored, onNext, isLast }) {
  const [choices, setChoices] = useState(() => startChoices(item));
  const [result, setResult] = useState(null);
  const pick = (ci, oi) => !result && setChoices((cs) => cs.map((v, i) => (i === ci ? oi : v)));

  const done = () => {
    const res = scoreRedraw(item, choices);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.source}</span>
        <h3 style={{ margin: "10px 0 4px" }}>{item.title}</h3>
        <Chart spec={specFor(item, choices)} />
        <div className="redraw-controls">
          {item.controls.map((c, ci) => (
            <div key={c.id} className="redraw-control">
              <div className="eyebrow">{c.label}</div>
              <div className="seg" role="group" aria-label={c.label}>
                {c.options.map((o, oi) => (
                  <button
                    key={o.t}
                    type="button"
                    className={choices[ci] === oi ? "btn seg-on" : "btn"}
                    aria-pressed={choices[ci] === oi}
                    onClick={() => pick(ci, oi)}
                    disabled={Boolean(result)}
                    data-testid={`opt-${c.id}-${oi}`}
                  >
                    {o.t}
                  </button>
                ))}
              </div>
              {result && (
                <p className={`line-note ${result.marks[ci] ? "" : "warn"}`} style={{ padding: "6px 0 0" }}>
                  <strong>{!isScored(c) ? "Either is fine." : result.marks[ci] ? "Right." : "Not this."}</strong> {c.why}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>Change what makes this chart misleading, and leave what&apos;s fine. The chart redraws as you go.</p>
            <button className="btn btn-primary" onClick={done}>It&apos;s fair now</button>
          </div>
        ) : (
          <>
            <RoundResult points={result.points} verdict={result.verdict} onNext={onNext} isLast={isLast} />
            {result.points < 100 && (
              <div className="card">
                <div className="eyebrow">The fair version</div>
                <Chart spec={specFor(item, rightChoices(item))} />
              </div>
            )}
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
      Most misleading charts are one or two settings away from honest ones: an axis start, a second scale, a running
      total, the wrong chart type. Here you get the author&apos;s controls. Fix what&apos;s wrong, and leave alone what
      was already fine.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a chart from work and the settings its author chose.</li>
        <li>Change the settings until the chart is fair. It redraws as you go.</li>
        <li>Points for every setting you get right. Changing a setting that was already fine counts against you.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function RedrawGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="redraw"
      title="Redraw It"
      skill="Data visualisation"
      intro={intro}
      deal={dealRedraw}
      getItem={getItem}
      Round={RedrawRound}
      challengeSeed={challengeSeed}
    />
  );
}
