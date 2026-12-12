"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { ALL_LESSONS } from "@/lib/lessons";
import { AUDIENCE } from "@/lib/classify/scenarios";
import { byId, dealClassify, scoreClassify, LEVELS } from "@/lib/classify/score";

export function ClassifyRound({ item, onScored, onNext, isLast }) {
  const [labels, setLabels] = useState(() => item.docs.map(() => null));
  const [result, setResult] = useState(null);
  const ready = labels.every((l) => l !== null);

  const pick = (i, l) => !result && setLabels((ls) => ls.map((x, k) => (k === i ? l : x)));
  const check = () => {
    const res = scoreClassify(item, labels);
    setResult(res);
    onScored(res);
  };
  const noteClass = (i) => (result.marks[i] === 1 ? "" : " warn");

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.team}</span>
        <p className="muted" style={{ margin: "10px 0 12px" }}>Label each file before the drive is opened up to the new access rules.</p>
        <ol className="classify-docs">
          {item.docs.map((d, i) => (
            <li key={d.name} className="classify-doc" data-testid="classify-doc">
              <div>
                <strong className="classify-name">{d.name}</strong>
                <div className="muted">{d.desc}</div>
              </div>
              <div className="seg" role="group" aria-label={`Label for ${d.name}`}>
                {LEVELS.map((name, l) => (
                  <button
                    key={name}
                    type="button"
                    className={labels[i] === l ? "btn seg-on" : "btn"}
                    aria-pressed={labels[i] === l}
                    onClick={() => pick(i, l)}
                    disabled={Boolean(result)}
                    data-testid={`box-${i}-${l}`}
                  >
                    {name}
                  </button>
                ))}
              </div>
              {result && (
                <p className={`line-note${noteClass(i)}`}>
                  <strong>
                    {labels[i] === d.level
                      ? `Right: ${LEVELS[d.level]}.`
                      : `${LEVELS[d.level]}, not ${LEVELS[labels[i]]}. ${labels[i] < d.level ? `Too open: ${AUDIENCE[labels[i]].toLowerCase()} could read it.` : "Too tight: it's locked away from people who need it."}`}
                  </strong>{" "}
                  {d.why}
                  <span className="faint"> ({ALL_LESSONS[d.lesson].title})</span>
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Who can open each label</div>
            <ul className="classify-key">
              {LEVELS.map((name, l) => (
                <li key={name}><strong>{name}:</strong> {AUDIENCE[l]}</li>
              ))}
            </ul>
            <button className="btn btn-primary" onClick={check} disabled={!ready}>Apply the labels</button>
            <div className="hint">Too open leaks; one level too tight earns half.</div>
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
      Most data leaks aren&apos;t hacks: they&apos;re a file shared with more people than it should have been. A label on each file
      decides who can open it. Label too low and the wrong people can read it; label everything top secret and people
      start forwarding copies just to get work done.
    </p>
    <div className="card">
      <ul>
        <li>Each round: five files from one team&apos;s shared drive.</li>
        <li>Label each one Public, Internal, Confidential or Restricted, then see who could have opened it.</li>
        <li>100 points a round. Too open earns nothing for that file; one level too tight earns half.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function ClassifyGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="classify-it"
      title="Classify It"
      skill="Data security"
      intro={intro}
      deal={dealClassify}
      getItem={getItem}
      Round={ClassifyRound}
      challengeSeed={challengeSeed}
    />
  );
}
