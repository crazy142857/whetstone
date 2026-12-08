"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { BOXES, BOX_HELP } from "@/lib/valueeffort/scenarios";
import { byId, dealBoxes, scoreBoxes } from "@/lib/valueeffort/score";

export function ValueEffortRound({ item, onScored, onNext, isLast }) {
  const [boxes, setBoxes] = useState(() => item.items.map(() => null));
  const [result, setResult] = useState(null);
  const pick = (ii, b) => !result && setBoxes((bs) => bs.map((v, i) => (i === ii ? b : v)));
  const left = boxes.filter((b) => b === null).length;

  const done = () => {
    const res = scoreBoxes(item, boxes);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.who}</span>
        <p className="situation" style={{ marginTop: 10 }}>{item.task}</p>
        <div className="redraw-controls">
          {item.items.map((x, ii) => (
            <div key={x.name} className="redraw-control">
              <div style={{ fontWeight: 600 }}>{x.name}</div>
              <div className="muted" style={{ fontSize: "0.9rem", margin: "2px 0 6px" }}>{x.detail}</div>
              <div className="seg" role="group" aria-label={x.name}>
                {BOXES.map((b, bi) => (
                  <button
                    key={b}
                    type="button"
                    className={boxes[ii] === bi ? "btn seg-on" : "btn"}
                    aria-pressed={boxes[ii] === bi}
                    onClick={() => pick(ii, bi)}
                    disabled={Boolean(result)}
                    data-testid={`box-${ii}-${bi}`}
                  >
                    {b}
                  </button>
                ))}
              </div>
              {result && (
                <p className={`line-note ${result.marks[ii] ? "" : "warn"}`} style={{ padding: "6px 0 0" }}>
                  <strong>{result.marks[ii] ? "Right." : `Better: ${x.right.map((r) => BOXES[r]).join(" or ")}.`}</strong> {x.why}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">The four boxes</div>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {BOXES.map((b) => (
                <li key={b}><strong>{b}</strong>: {BOX_HELP[b]}</li>
              ))}
            </ul>
            <button className="btn btn-primary" onClick={done} disabled={left > 0}>
              {left > 0 ? `Sort ${left} more` : "Lock in the plan"}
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
      Every data team has more requests than people. The quickest way to sort them is two questions: how much is it worth,
      and how much work is it? Value means a decision changed, hours saved or a risk removed, not who asked or how
      impressive it sounds. Each round is a team&apos;s list. Put each request in its box.
    </p>
    <div className="card">
      <ul>
        <li>Each round: four requests, with what each is worth and roughly how long it takes.</li>
        <li>Sort each into Quick win, Big bet, Fill-in or Money pit.</li>
        <li>Points for every request in a box that fits. The reveal explains each one.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function ValueEffortGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="value-effort"
      title="Value or Effort"
      skill="Data strategy"
      intro={intro}
      deal={dealBoxes}
      getItem={getItem}
      Round={ValueEffortRound}
      challengeSeed={challengeSeed}
    />
  );
}
