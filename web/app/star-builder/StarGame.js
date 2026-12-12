"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { byId, choicesOf, dealStar, scoreStar, startPlaces, UNPLACED } from "@/lib/starbuild/score";

export function StarRound({ item, onScored, onNext, isLast }) {
  const [places, setPlaces] = useState(() => startPlaces(item));
  const [result, setResult] = useState(null);
  const choices = choicesOf(item);
  const pick = (ci, t) => !result && setPlaces((ps) => ps.map((v, i) => (i === ci ? t : v)));
  const left = places.filter((p) => p === UNPLACED).length;

  const test = () => {
    const res = scoreStar(item, places);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.process}</span>
        <p className="situation" style={{ marginTop: 10 }}>Grain: {item.grain}</p>
        <div className="star-tables" aria-label="Tables">
          {choices.map((t, ti) => (
            <div key={t} className={`star-table${ti === 0 ? " fact" : ""}${ti === choices.length - 1 ? " out" : ""}`}>
              <strong>{t}</strong>
              <ul>
                {item.cols.map((c, ci) => (places[ci] === ti ? <li key={c[0]} className="code-name">{c[0]}</li> : null))}
              </ul>
            </div>
          ))}
        </div>
        <div className="redraw-controls" style={{ marginTop: 14 }}>
          {item.cols.map((c, ci) => (
            <div key={c[0]} className="redraw-control">
              <div>
                <span className="code-name">{c[0]}</span> <span className="faint">e.g. {c[1]}</span>
              </div>
              <div className="seg" role="group" aria-label={`Where ${c[0]} goes`}>
                {choices.map((t, ti) => (
                  <button
                    key={t}
                    type="button"
                    className={places[ci] === ti ? "btn seg-on" : "btn"}
                    aria-pressed={places[ci] === ti}
                    onClick={() => pick(ci, ti)}
                    disabled={Boolean(result)}
                    data-testid={`col-${ci}-${ti}`}
                  >
                    {t.replace(" (fact)", "")}
                  </button>
                ))}
              </div>
              {result && (
                <p className={`line-note ${result.marks[ci] ? "" : "warn"}`} style={{ padding: "6px 0 0" }}>
                  <strong>{result.marks[ci] ? "Right." : `Better: ${c[2].map((r) => choices[r]).join(" or ")}.`}</strong> {c[4]}
                </p>
              )}
            </div>
          ))}
        </div>
        {result && (
          <>
            <div className="eyebrow" style={{ marginTop: 12 }}>The business asks</div>
            <ul className="star-questions">
              {item.questions.map((q, qi) => (
                <li key={q.q} className={result.answered[qi] ? "good" : "bad"} data-testid="star-question">
                  {result.answered[qi] ? "✓ Answered right: " : "✗ Comes out wrong: "}
                  {q.q}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>
              Put each column in the fact table, the dimension it describes, or leave it out if it doesn&apos;t belong at
              this grain.
            </p>
            <button className="btn btn-primary" onClick={test} disabled={left > 0}>
              {left > 0 ? `Place ${left} more column${left === 1 ? "" : "s"}` : "Test the model"}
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
      A star schema is the usual shape for reporting: a fact table of events in the middle (one row per sale, per
      ticket, per night) and dimension tables around it describing who, what, where and when. Each round is a business
      process and its columns. Build the star, then see which of the business&apos;s questions it answers correctly.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a process, its grain (what one fact row means) and its columns.</li>
        <li>Place each column in the fact, a dimension, or leave it out.</li>
        <li>Points for every column placed right. The reveal tests the model on real questions.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function StarGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="star-builder"
      title="Star Schema Builder"
      skill="Data modeling"
      intro={intro}
      deal={dealStar}
      getItem={getItem}
      Round={StarRound}
      challengeSeed={challengeSeed}
    />
  );
}
