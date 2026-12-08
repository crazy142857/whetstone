"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { CHOICES, CHOICE_LABELS } from "@/lib/install/scenarios";
import { byId, dealInstall, scoreInstall } from "@/lib/install/score";

export function InstallRound({ item, onScored, onNext, isLast }) {
  const [result, setResult] = useState(null);

  const choose = (choice) => {
    if (result) return;
    const res = scoreInstall(item, choice);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card doc-card">
        <blockquote className="claim">
          <p>"{item.want}"</p>
          <footer className="faint">{item.who}</footer>
        </blockquote>
        <div className="listing">
          <div className="eyebrow">{item.item.kind}</div>
          <div className="listing-name">{item.item.name}</div>
          <ul className="facts">
            {item.item.facts.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>Should this go on their machine?</p>
            <div className="choices">
              {CHOICES.map((c) => (
                <button key={c} className={`btn choice choice-${c}`} onClick={() => choose(c)}>
                  {CHOICE_LABELS[c]}
                </button>
              ))}
            </div>
            <div className="hint">Check first: hold off until IT or someone who knows has looked.</div>
          </div>
        ) : (
          <>
            <RoundResult points={result.points} verdict={result.verdict} onNext={onNext} isLast={isLast} />
            <div className="card explain">
              <div className="result-row two">
                <div><div className="eyebrow">Best call</div><div className="big" data-testid="answer">{CHOICE_LABELS[item.answer]}</div></div>
                <div><div className="eyebrow">You</div><div className="big">{CHOICE_LABELS[result.choice]}</div></div>
              </div>
              <p style={{ marginTop: 12 }}>{item.why}</p>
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
      AI tools come with add-ons: browser extensions, plugins, MCP servers that give an assistant new powers, Python
      packages, model files. Each one runs with your access. Most are fine. A few are look-alikes, over-reach, or
      quietly changed hands.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a colleague wants to install something, and what its listing shows.</li>
        <li>Choose Install, Check first, or Don't install.</li>
        <li>100 points for the right call. Being careful gets partial credit; installing something risky gets none.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function InstallGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="install"
      title="Install or Not"
      skill="AI security"
      intro={intro}
      deal={dealInstall}
      getItem={getItem}
      Round={InstallRound}
      challengeSeed={challengeSeed}
    />
  );
}
