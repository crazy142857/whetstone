"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { HOLDS_UP } from "@/lib/spin/scenarios";
import { byId, dealSpin, scoreSpin, HOLDS_UP_CHOICE } from "@/lib/spin/score";

export function SpinRound({ item, onScored, onNext, isLast }) {
  const [result, setResult] = useState(null);
  const choices = [...item.options.map((o, i) => ({ i, t: o.t })), { i: HOLDS_UP_CHOICE, t: HOLDS_UP }];
  const label = (i) => choices.find((c) => c.i === i).t;

  const choose = (i) => {
    if (result) return;
    const res = scoreSpin(item, i);
    setResult(res);
    onScored(res);
  };

  const cls = (i) => {
    if (!result) return "btn option";
    if (i === result.answer) return "btn option right";
    if (i === result.choice) return "btn option wrong";
    return "btn option";
  };

  return (
    <div className="game">
      <div className="card doc-card">
        <div className="doc-head">
          <span className="pill">{item.source}</span>
        </div>
        <blockquote className="claim">
          <p>"{item.claim}"</p>
          <footer className="faint">{item.who}</footer>
        </blockquote>
        <div className="eyebrow">What you can find out</div>
        <ul className="facts">
          {item.facts.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </div>
      <div className="panel">
        <div className="card panel">
          <div className="eyebrow">Stat or spin?</div>
          <p style={{ margin: 0 }}>What's wrong with this claim?</p>
          <div className="options" role="group" aria-label="Your answer">
            {choices.map((c) => (
              <button key={c.i} className={cls(c.i)} onClick={() => choose(c.i)} disabled={Boolean(result)} data-choice={c.i}>
                {c.t}
              </button>
            ))}
          </div>
        </div>
        {result && (
          <>
            <RoundResult points={result.points} verdict={result.verdict} onNext={onNext} isLast={isLast} />
            <div className="card explain">
              <div className="eyebrow">The right reading</div>
              <p className="big-answer" data-testid="answer">{label(result.answer)}</p>
              <p>{item.why}</p>
              <p className="fairer"><strong>Fairer:</strong> {item.better}</p>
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
      Every week someone at work says a number proves something. Sometimes it does. Often it's one of a dozen classic
      traps: rare events, missing denominators, averages that describe nobody, a convenient starting month.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a claim from a meeting, a slide or a chat, and the facts you could dig up behind it.</li>
        <li>Pick what's wrong with it, or say it holds up. 100 points for the right reading.</li>
        <li>Some claims are fair. Doubting everything costs points too.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function SpinGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="spin"
      title="Stat or Spin"
      skill="Reading data"
      intro={intro}
      deal={dealSpin}
      getItem={getItem}
      Round={SpinRound}
      challengeSeed={challengeSeed}
    />
  );
}
