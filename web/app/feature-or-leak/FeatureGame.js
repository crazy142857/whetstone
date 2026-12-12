"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { CHOICES } from "@/lib/features/scenarios";
import { byId, dealFeatures, scoreFeatures, startChoices } from "@/lib/features/score";

export function FeatureRound({ item, onScored, onNext, isLast }) {
  const [choices, setChoices] = useState(() => startChoices(item));
  const [result, setResult] = useState(null);
  const pick = (i, c) => !result && setChoices((cs) => cs.map((v, k) => (k === i ? c : v)));
  const used = choices.filter((c) => c === 0).length;

  const done = () => {
    const res = scoreFeatures(item, choices);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card">
        <span className="pill">The model</span>
        <p className="situation" style={{ marginTop: 10 }}>{item.model}</p>
        <p className="muted" style={{ marginTop: 0 }}>{item.when}</p>
        <div className="redraw-controls">
          {item.features.map((x, i) => (
            <div key={x.name} className="redraw-control">
              <div className="code-name">{x.name}</div>
              <div className="muted" style={{ fontSize: "0.9rem", margin: "2px 0 6px" }}>{x.desc}</div>
              <div className="seg" role="group" aria-label={x.name}>
                {CHOICES.map((c, ci) => (
                  <button
                    key={c}
                    type="button"
                    className={choices[i] === ci ? "btn seg-on" : "btn"}
                    aria-pressed={choices[i] === ci}
                    onClick={() => pick(i, ci)}
                    disabled={Boolean(result)}
                    data-testid={`feat-${i}-${ci}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {result && (
                <p className={`line-note ${result.marks[i] ? "" : "warn"}`} style={{ padding: "6px 0 0" }}>
                  <strong>{result.marks[i] ? "Right." : `Better: ${CHOICES[x.right].toLowerCase()}.`}</strong> {x.why}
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
            <p style={{ margin: 0 }}>
              The draft uses every column. Leave out anything the model wouldn&apos;t have when it runs, anything that is the
              answer in disguise, and anything that shouldn&apos;t decide.
            </p>
            <button className="btn btn-primary" onClick={done}>Train with {used} feature{used === 1 ? "" : "s"}</button>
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
      The fastest way to build a model that looks brilliant and fails in real use is to feed it a column it won&apos;t have
      when it runs. Each round is a model about to be trained, with a draft that uses every column. Decide what stays.
    </p>
    <div className="card">
      <ul>
        <li>Each round: what the model predicts, when it runs, and five columns.</li>
        <li>Keep each column or leave it out.</li>
        <li>Points for every column decided right. Leaving out good features costs points too.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function FeatureGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="feature-or-leak"
      title="Feature or Leak"
      skill="Data science and ML"
      intro={intro}
      deal={dealFeatures}
      getItem={getItem}
      Round={FeatureRound}
      challengeSeed={challengeSeed}
    />
  );
}
