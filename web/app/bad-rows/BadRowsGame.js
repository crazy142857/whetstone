"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { ALL_LESSONS } from "@/lib/lessons";
import { byId, dealRows, scoreRows } from "@/lib/rows/score";

export function BadRowsRound({ item, onScored, onNext, isLast }) {
  const [flagged, setFlagged] = useState(() => new Set());
  const [result, setResult] = useState(null);

  const toggle = (i) => {
    if (result) return;
    const next = new Set(flagged);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setFlagged(next);
  };

  const check = () => {
    const res = scoreRows(item, [...flagged]);
    setResult(res);
    onScored(res);
  };

  const rowClass = (row, i) => {
    if (!result) return flagged.has(i) ? "data-row flagged" : "data-row";
    if (row.bad) return result.hits.includes(i) ? "data-row hit" : "data-row missed";
    if (flagged.has(i)) return result.falseFlags.includes(i) ? "data-row false-flag" : "data-row hit";
    return "data-row";
  };
  const cols = { gridTemplateColumns: `repeat(${item.columns.length}, minmax(0, 1fr))` };

  return (
    <div className="game">
      <div className="card doc-card">
        <div className="doc-head">
          <span className="pill">{item.source}</span>
          <p className="muted">Tap every row that shouldn't go into the report as it stands.</p>
        </div>
        <div className="data-table" role="group" aria-label="The table">
          <div className="data-head" style={cols}>
            {item.columns.map((c) => <span key={c}>{c}</span>)}
          </div>
          {item.rows.map((row, i) => (
            <div key={i}>
              <button
                type="button"
                className={rowClass(row, i)}
                style={cols}
                aria-pressed={flagged.has(i)}
                onClick={() => toggle(i)}
                disabled={Boolean(result)}
                data-testid={`row-${i}`}
              >
                {row.c.map((v, j) => <span key={j}>{v}</span>)}
              </button>
              {result && row.bad && (
                <div className="line-note">
                  <strong>{ALL_LESSONS[row.bad].title}.</strong> {row.why}
                </div>
              )}
              {result && !row.bad && result.falseFlags.includes(i) && <div className="line-note warn">This row is fine.</div>}
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>Flag the rows you wouldn't trust. If the whole table checks out, say it's clean.</p>
            <button className="btn btn-primary" onClick={check}>
              {flagged.size === 0 ? "It's clean" : `Flag ${flagged.size} row${flagged.size > 1 ? "s" : ""}`}
            </button>
            <div className="hint">Flagging a row that's fine costs points too.</div>
          </div>
        ) : (
          <>
            <RoundResult points={result.points} verdict={result.verdict} onNext={onNext} isLast={isLast} />
            {result.clean && (
              <div className="card explain">
                <p>{item.clean}</p>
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
      Most bad numbers in a report start as a few bad rows: a value that can't be true, a unit from another system, a
      test account, a payment stored twice. Each looks ordinary at a glance. The habit that catches them is reading a
      table with a few questions in mind before it goes anywhere.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a small table from work, about to be used for a report.</li>
        <li>Tap every row you wouldn&apos;t trust as it stands. Some tables are clean: then flag nothing.</li>
        <li>100 points a round. Missing a bad row or flagging a good one costs points.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function BadRowsGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="bad-rows"
      title="Bad Rows"
      skill="Data quality"
      intro={intro}
      deal={dealRows}
      getItem={getItem}
      Round={BadRowsRound}
      challengeSeed={challengeSeed}
    />
  );
}
