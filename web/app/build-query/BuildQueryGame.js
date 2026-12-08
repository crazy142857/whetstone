"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { toSql } from "@/lib/query/engine";
import { TABLES } from "@/lib/query/scenarios";
import { buildQuery, byId, dealQuery, resultFor, scoreQuery, startChoices } from "@/lib/query/score";

const cell = (v) => (v === null ? <span className="faint">NULL</span> : typeof v === "number" ? v.toLocaleString("en-MY") : v);

function Table({ title, columns, rows, testId }) {
  return (
    <div className="quiz-table-wrap" data-testid={testId}>
      {title && <div className="eyebrow quiz-table-title">{title}</div>}
      <table className="quiz-table">
        <thead>
          <tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((v, j) => <td key={j}>{cell(v)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BuildQueryRound({ item, onScored, onNext, isLast }) {
  const [choices, setChoices] = useState(() => startChoices(item));
  const [result, setResult] = useState(null);
  const pick = (si, oi) => !result && setChoices((cs) => cs.map((v, i) => (i === si ? oi : v)));
  const out = resultFor(item, choices);

  const submit = () => {
    const res = scoreQuery(item, choices);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card">
        <p className="situation" style={{ marginTop: 0 }}>{item.question}</p>
        {item.tables.map((t) => (
          <Table key={t} title={t} columns={TABLES[t].columns} rows={TABLES[t].rows} />
        ))}
        <div className="redraw-controls">
          {item.slots.map((slot, si) => (
            <div key={slot.label} className="redraw-control">
              <div className="eyebrow">{slot.label}</div>
              <div className="seg" role="group" aria-label={slot.label}>
                {item.slots[si].options.map((o, oi) => (
                  <button
                    key={o.t}
                    type="button"
                    className={choices[si] === oi ? "btn seg-on code-btn" : "btn code-btn"}
                    aria-pressed={choices[si] === oi}
                    onClick={() => pick(si, oi)}
                    disabled={Boolean(result)}
                    data-testid={`slot-${si}-${oi}`}
                  >
                    {o.t}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <pre className="quiz-code" data-testid="sql">{toSql(buildQuery(item, choices))}</pre>
        <Table title="Result" columns={out.columns} rows={out.rows} testId="result" />
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>Fill the slots until the query answers the question. The result runs as you go; you decide when it&apos;s right.</p>
            <button className="btn btn-primary" onClick={submit}>That&apos;s the answer</button>
          </div>
        ) : (
          <>
            <RoundResult points={result.points} verdict={result.verdict} onNext={onNext} isLast={isLast} />
            <div className="card explain">
              <p>{item.why}</p>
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
      A query that runs isn&apos;t a query that&apos;s right. Most wrong numbers come from a handful of SQL habits: counting
      rows instead of customers, an INNER JOIN that drops guests, a join that doubles a total, a NULL that silently fails a
      comparison. Here a small shop&apos;s tables are on screen and the query runs as you build it.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a question, the tables, and a query with a few slots to fill.</li>
        <li>Pick an option for each slot. The SQL and its result update live.</li>
        <li>100 points when your result is the right answer, however you got there.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function BuildQueryGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="build-query"
      title="Build the Query"
      skill="Data analytics"
      intro={intro}
      deal={dealQuery}
      getItem={getItem}
      Round={BuildQueryRound}
      challengeSeed={challengeSeed}
    />
  );
}
