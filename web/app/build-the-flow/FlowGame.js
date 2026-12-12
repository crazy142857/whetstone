"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { STAGES, bestFlow, optionOf, scoreFlow } from "@/lib/flow/engine";
import { byId, dealFlow } from "@/lib/flow/score";

const NONE = -1;

export function FlowRound({ item, onScored, onNext, isLast }) {
  const [picks, setPicks] = useState(() => STAGES.map(() => NONE));
  const [result, setResult] = useState(null);
  const pick = (si, oi) => !result && setPicks((ps) => ps.map((v, i) => (i === si ? oi : v)));
  const ready = picks.every((p) => p !== NONE);
  const cost = ready ? picks.reduce((sum, p, i) => sum + optionOf(i, p).cost, 0) : null;

  const check = () => {
    const res = scoreFlow(item, picks);
    setResult(res);
    onScored(res);
  };
  const best = result ? bestFlow(item) : null;

  return (
    <div className="game">
      <div className="card">
        <span className="pill">The brief</span>
        <p className="situation" style={{ marginTop: 10 }}>{item.brief}</p>
        <p className="faint" style={{ marginTop: 0 }}>Budget: {item.budget} units a month (about RM {item.budget},000).</p>
        <div className="flow">
          {STAGES.map((st, si) => (
            <div key={st.id} className="flow-stage">
              <div className="eyebrow">{si + 1}. {st.title}</div>
              <div className="seg flow-options" role="group" aria-label={st.title}>
                {st.options.map((o, oi) => (
                  <button
                    key={o.id}
                    type="button"
                    className={picks[si] === oi ? "btn seg-on" : "btn"}
                    aria-pressed={picks[si] === oi}
                    onClick={() => pick(si, oi)}
                    disabled={Boolean(result)}
                    data-testid={`stage-${si}-${oi}`}
                  >
                    {o.name} <span className="faint">· {o.cost} unit{o.cost === 1 ? "" : "s"}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {result && (
          <>
            <div className="eyebrow" style={{ marginTop: 14 }}>Checked against the brief</div>
            <ul className="star-questions">
              {result.checks.map((c) => (
                <li key={c.id} className={c.pass ? "good" : "bad"} data-testid="flow-check">
                  {c.pass ? "✓" : "✗"} {c.label}. <span className="faint">{c.why}</span>
                </li>
              ))}
            </ul>
            <p className="line-note">
              <strong>A design that meets the brief:</strong> {best.map((p, i) => optionOf(i, p).name).join(" → ")} (
              {scoreFlow(item, best).cost} units).
            </p>
          </>
        )}
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>Pick one option at each step. The design is checked for freshness, cost, access, load and volume, whichever the brief cares about.</p>
            {cost !== null && <p className="faint" style={{ margin: 0 }}>This design: {cost} unit{cost === 1 ? "" : "s"} a month.</p>}
            <button className="btn btn-primary" onClick={check} disabled={!ready}>
              {ready ? "Check the design" : "Pick all three steps"}
            </button>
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
      Every data request hides an architecture decision: how the data gets in, where it&apos;s kept, and how people get
      it. The flashiest design isn&apos;t the best one, and the cheapest one often leaks or falls over. Each round is a
      brief from the business; build the flow that meets it.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a brief with a freshness need, a budget and sometimes access, load or volume rules.</li>
        <li>Pick how it gets in, where it&apos;s kept and how it reaches people.</li>
        <li>Points for each check the design passes. The reveal shows the cheapest design that meets the brief.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function FlowGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="build-the-flow"
      title="Build the Flow"
      skill="Data architecture"
      intro={intro}
      deal={dealFlow}
      getItem={getItem}
      Round={FlowRound}
      challengeSeed={challengeSeed}
    />
  );
}
