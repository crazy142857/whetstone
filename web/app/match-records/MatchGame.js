"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { ALL_LESSONS } from "@/lib/lessons";
import { byId, dealMatch, scoreMatch, SAME, APART } from "@/lib/match/score";

const letter = (i) => String.fromCharCode(65 + i);
const CHOICES = [
  [SAME, "Same person"],
  [APART, "Different people"],
];

export function MatchRound({ item, onScored, onNext, isLast }) {
  const [calls, setCalls] = useState(() => item.pairs.map(() => null));
  const [result, setResult] = useState(null);
  const ready = calls.every((c) => c !== null);

  const choose = (i, c) => !result && setCalls((cs) => cs.map((x, k) => (k === i ? c : x)));
  const check = () => {
    const res = scoreMatch(item, calls);
    setResult(res);
    onScored(res);
  };
  // Emails are the longest values, so they get the widest column.
  const cols = { gridTemplateColumns: `1.4rem ${item.columns.map((c) => (c === "Email" ? "minmax(0, 1.6fr)" : "minmax(0, 1fr)")).join(" ")}` };

  return (
    <div className="game">
      <div className="card doc-card">
        <div className="doc-head">
          <span className="pill">{item.source}</span>
          <p className="muted">The matching tool flagged these pairs as possible duplicates. Merge or keep apart?</p>
        </div>
        <div className="data-table" role="table" aria-label="The records">
          <div className="data-head" style={cols} role="row">
            <span role="columnheader" />
            {item.columns.map((c) => <span key={c} role="columnheader">{c}</span>)}
          </div>
          {item.records.map((rec, i) => (
            <div key={i} className="data-row static" style={cols} role="row">
              <span role="cell"><strong>{letter(i)}</strong></span>
              {rec.map((v, j) => <span key={j} role="cell">{v}</span>)}
            </div>
          ))}
        </div>
        <ol className="match-pairs">
          {item.pairs.map((p, i) => (
            <li key={i} className={result ? (result.right[i] ? "match-pair right" : "match-pair wrong") : "match-pair"} data-testid="match-pair">
              <div className="match-q">
                <strong>{letter(p.a)} and {letter(p.b)}</strong>
                <span className="faint"> · {item.records[p.a][0]} / {item.records[p.b][0]}</span>
              </div>
              <div className="seg" role="group" aria-label={`Records ${letter(p.a)} and ${letter(p.b)}`}>
                {CHOICES.map(([c, label]) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={calls[i] === c}
                    className={calls[i] === c ? "btn seg-on" : "btn"}
                    onClick={() => choose(i, c)}
                    disabled={Boolean(result)}
                    data-testid={`box-${i}-${c}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {result && (
                <div className="line-note">
                  <strong>{p.same ? "Same person" : "Different people"}: {ALL_LESSONS[p.lesson].title.toLowerCase()}.</strong> {p.why}
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>Decide every pair, then merge.</p>
            <button className="btn btn-primary" onClick={check} disabled={!ready}>Merge the duplicates</button>
            <div className="hint">Merging two different people costs more than missing a duplicate.</div>
          </div>
        ) : (
          <>
            <RoundResult points={result.points} verdict={result.verdict} onNext={onNext} isLast={isLast} />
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
      Every customer list ends up with the same person twice: a nickname, a new address, a phone typed another way. Merge
      too little and one customer gets three letters; merge too much and two people share one account, with each other&apos;s
      orders and consents.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a few records from two systems, and the pairs a matching tool flagged.</li>
        <li>For each pair, decide: the same person, or different people.</li>
        <li>100 points a round. A wrong merge costs half as much again as a missed duplicate.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function MatchGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="match-records"
      title="Match the Records"
      skill="Data quality"
      intro={intro}
      deal={dealMatch}
      getItem={getItem}
      Round={MatchRound}
      challengeSeed={challengeSeed}
    />
  );
}
