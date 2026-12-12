"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { SAFEGUARDS, EVENTS, bestSet, costOf, incidentLog, scoreTycoon } from "@/lib/tycoon/engine";
import { byId, dealTycoon } from "@/lib/tycoon/score";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function TycoonRound({ item, onScored, onNext, isLast }) {
  const [bought, setBought] = useState([]);
  const [result, setResult] = useState(null);
  const toggle = (id) => !result && setBought((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]));
  const cost = costOf(bought);
  const over = cost > item.budget;

  const run = () => {
    const res = scoreTycoon(item, bought);
    setResult(res);
    onScored(res);
  };
  const best = result ? bestSet(item) : null;

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.pipeline}</span>
        <div className="eyebrow" style={{ marginTop: 12 }}>Last month&apos;s incidents</div>
        <ul className="tycoon-log">
          {incidentLog(item).map((x) => (
            <li key={x.event}>{x.text} <span className="faint">({x.times} times)</span></li>
          ))}
        </ul>
        <div className="eyebrow" style={{ marginTop: 12 }}>Safeguards you can build</div>
        <div className="tycoon-guards">
          {item.offered.map((id, i) => {
            const g = SAFEGUARDS[id];
            const on = bought.includes(id);
            return (
              <button
                key={id}
                type="button"
                className={`btn tycoon-guard${on ? " seg-on" : ""}`}
                aria-pressed={on}
                onClick={() => toggle(id)}
                disabled={Boolean(result)}
                data-testid={`guard-${i}`}
              >
                <span>{on ? "☑" : "☐"} {g.name}</span>
                <span className="faint">{g.cost} day{g.cost === 1 ? "" : "s"}</span>
              </button>
            );
          })}
        </div>
        {result && (
          <>
            <div className="eyebrow" style={{ marginTop: 14 }}>The week</div>
            <ol className="agent-log" style={{ listStyle: "none", paddingLeft: 0 }}>
              {result.nights.map((n) => (
                <li key={n.day} data-testid="tycoon-night">
                  <strong>{DAYS[n.day]}:</strong> {EVENTS[n.event].text}.
                  <div className={n.good ? "agent-out good" : "agent-out bad"}>{n.good ? "✓" : "✗"} {result.over ? "Not built: over budget" : n.result}</div>
                </li>
              ))}
            </ol>
            <p className="line-note">
              <strong>Cheapest set for a quiet week:</strong> {best.map((id) => SAFEGUARDS[id].name).join("; ")} ({costOf(best)} days).
            </p>
          </>
        )}
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>You have {item.budget} days of engineering time. Next week will look a lot like last month.</p>
            <div className="bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (100 * cost) / item.budget)}%` }} /></div>
            <p className={over ? "line-note warn" : "faint"} style={{ margin: 0 }}>
              {cost} of {item.budget} days used{over ? ": over budget" : ""}
            </p>
            <button className="btn btn-primary" onClick={run} disabled={over}>Run the week</button>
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
      Pipelines rarely crash. They load the wrong thing quietly: a file twice, a renamed column as blanks, half a day as a
      whole one. Each round is a nightly pipeline, last month&apos;s incidents and a few days of engineering time. Build
      the safeguards that matter, then run a week.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a pipeline, its incident history and a time budget.</li>
        <li>Pick safeguards within the budget. Some look impressive and catch nothing.</li>
        <li>Points for every night that ends with a correct report. The reveal shows the cheapest set that works.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function TycoonGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="pipeline-tycoon"
      title="Pipeline Tycoon"
      skill="Data engineering"
      intro={intro}
      deal={dealTycoon}
      getItem={getItem}
      Round={TycoonRound}
      challengeSeed={challengeSeed}
    />
  );
}
