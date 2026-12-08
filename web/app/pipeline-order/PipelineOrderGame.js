"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { byId, dealOrder, move, scoreOrder } from "@/lib/order/score";

export function PipelineOrderRound({ item, onScored, onNext, isLast }) {
  const [order, setOrder] = useState(() => item.start);
  const [result, setResult] = useState(null);
  const text = Object.fromEntries(item.steps.map((x) => [x.id, x.t]));
  const nudge = (i, d) => !result && setOrder((o) => move(o, i, d));

  const done = () => {
    const res = scoreOrder(item, order);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.title}</span>
        <p className="situation" style={{ marginTop: 10 }}>{item.situation}</p>
        <ol className="order-list" data-testid="order">
          {order.map((id, i) => (
            <li key={id} className="order-step" data-step={id}>
              <span className="num order-n">{i + 1}</span>
              <span className="order-t">{text[id]}</span>
              <span className="order-btns">
                <button type="button" className="btn" onClick={() => nudge(i, -1)} disabled={Boolean(result) || i === 0} aria-label={`Move up: ${text[id]}`}>↑</button>
                <button type="button" className="btn" onClick={() => nudge(i, 1)} disabled={Boolean(result) || i === order.length - 1} aria-label={`Move down: ${text[id]}`}>↓</button>
              </span>
            </li>
          ))}
        </ol>
        {result && (
          <div style={{ marginTop: 12 }}>
            <div className="eyebrow">What had to come first</div>
            {item.rules.map(([a, b, why], ri) => (
              <p key={ri} className={`line-note ${result.kept[ri] ? "" : "warn"}`} style={{ padding: "6px 0 0" }}>
                <strong>{result.kept[ri] ? "✓" : "✗"} &ldquo;{text[a]}&rdquo; before &ldquo;{text[b]}&rdquo;.</strong> {why}
              </p>
            ))}
          </div>
        )}
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>Put the steps in an order that can&apos;t corrupt the data or mislead anyone. Use the arrows to move a step.</p>
            <button className="btn btn-primary" onClick={done}>Run it in this order</button>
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
      The same steps in a different order can make a pipeline safe or make it quietly wrong: duplicates counted before
      they&apos;re removed, dates taken before time zones are fixed, a live table overwritten before the new one is
      checked. Each round is a real-looking job with its steps shuffled.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a data job and its steps, in the wrong order.</li>
        <li>Move the steps with the arrows until the order is safe.</li>
        <li>Points for every &ldquo;this must come before that&rdquo; you keep. Any order that keeps them all is right.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function PipelineOrderGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="pipeline-order"
      title="Pipeline Order"
      skill="Data engineering"
      intro={intro}
      deal={dealOrder}
      getItem={getItem}
      Round={PipelineOrderRound}
      challengeSeed={challengeSeed}
    />
  );
}
