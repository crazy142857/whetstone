"use client";

import { useMemo, useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { flagged as flagRows, offChoices, scoreRules } from "@/lib/fixrule/engine";
import { byId, dealRules } from "@/lib/fixrule/score";

export function FixRuleRound({ item, onScored, onNext, isLast }) {
  const [choices, setChoices] = useState(() => offChoices(item));
  const [result, setResult] = useState(null);
  const flags = useMemo(() => flagRows(item, choices), [item, choices]);
  const pick = (k, o) => !result && setChoices((cs) => cs.map((v, i) => (i === k ? o : v)));
  const nFlagged = flags.filter(Boolean).length;

  const check = () => {
    const res = scoreRules(item, choices);
    setResult(res);
    onScored(res);
  };

  const rowClass = (row, i) => {
    if (!result) return flags[i] ? "data-row flagged" : "data-row";
    if (row.bad) return flags[i] ? "data-row hit" : "data-row missed";
    return flags[i] ? "data-row false-flag" : "data-row";
  };
  const cols = { gridTemplateColumns: `repeat(${item.columns.length}, minmax(0, 1fr))` };

  return (
    <div className="game">
      <div className="card doc-card">
        <div className="doc-head">
          <span className="pill">{item.who}</span>
          <p className="muted">{item.task}</p>
        </div>
        <div className="redraw-controls">
          {item.rules.map((rule, k) => (
            <div key={rule.label} className="redraw-control">
              <div style={{ fontWeight: 600 }}>Check: {rule.label}</div>
              <div className="seg" role="group" aria-label={rule.label}>
                {rule.options.map((o, oi) => (
                  <button
                    key={o.t}
                    type="button"
                    className={choices[k] === oi ? "btn seg-on" : "btn"}
                    aria-pressed={choices[k] === oi}
                    onClick={() => pick(k, oi)}
                    disabled={Boolean(result)}
                    data-testid={`rule-${k}-${oi}`}
                  >
                    {o.t}
                  </button>
                ))}
              </div>
              {result && (
                <p className={`line-note ${rule.right.includes(choices[k]) ? "" : "warn"}`} style={{ padding: "6px 0 0" }}>
                  <strong>{rule.right.includes(choices[k]) ? "Right." : `Better: ${rule.right.map((r) => rule.options[r].t).join(" or ")}.`}</strong>
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="eyebrow" style={{ marginTop: 14 }}>
          {result ? "What the checks did" : `The checks flag ${nFlagged} of ${item.rows.length} rows`}
        </div>
        <div className="data-table" role="table" aria-label="The table">
          <div className="data-head" style={cols} role="row">
            {item.columns.map((c) => <span key={c} role="columnheader">{c}</span>)}
          </div>
          {item.rows.map((row, i) => (
            <div key={i}>
              <div className={rowClass(row, i)} style={cols} role="row" data-testid={`frow-${i}`} data-flagged={flags[i]}>
                {row.c.map((v, j) => <span key={j} role="cell">{v === "" ? <em className="faint">blank</em> : v}</span>)}
              </div>
              {result && row.why && (
                <div className={`line-note ${result.marks[i] ? "" : "warn"}`}>
                  <strong>{row.bad ? (flags[i] ? "Caught." : "Got through.") : flags[i] ? "Flagged, but it's fine." : "Fine."}</strong> {row.why}
                </div>
              )}
              {result && !row.why && !result.marks[i] && (
                <div className="line-note warn"><strong>Flagged, but it's fine.</strong></div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>
              Switch on and tune the checks. Rows a check would stop are highlighted as you go. Catch every bad row, and
              nothing that's fine.
            </p>
            <button className="btn btn-primary" onClick={check}>Run these checks</button>
            <div className="hint">A check that stops good rows costs points too.</div>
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
      Data checks are the cheapest way to stop bad rows before they reach a report, but only if they're written well. Too
      loose and problems slip through; too strict and good rows are stopped, until someone switches the check off. Each
      round is a table about to be loaded. Set the checks so they catch every bad row and nothing else.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a table, what the business says about it, and a few checks you can switch on and tune.</li>
        <li>Rows the checks would stop light up as you change them. Decide which of those are really bad.</li>
        <li>Points for every row handled right: bad rows stopped, good rows let through.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function FixRuleGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="fix-the-rule"
      title="Fix the Rule"
      skill="Data quality"
      intro={intro}
      deal={dealRules}
      getItem={getItem}
      Round={FixRuleRound}
      challengeSeed={challengeSeed}
    />
  );
}
