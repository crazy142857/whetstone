"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import Chart from "@/components/Chart";
import { HONEST } from "@/lib/charts/scenarios";
import { byId, dealCharts, scoreChart, HONEST_CHOICE } from "@/lib/charts/score";

export function ChartRound({ item, onScored, onNext, isLast }) {
  const [result, setResult] = useState(null);
  const choices = [...item.options.map((o, i) => ({ i, t: o.t })), { i: HONEST_CHOICE, t: HONEST }];
  const label = (i) => choices.find((c) => c.i === i).t;
  const fair = result && result.answer === HONEST_CHOICE;

  const choose = (i) => {
    if (result) return;
    const res = scoreChart(item, i);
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
      <div className="doc-card">
        <div className="card chart-card">
          <span className="pill">{item.source}</span>
          <h3 className="chart-title">{item.title}</h3>
          <Chart spec={item.chart} label={`Chart: ${item.title}`} />
        </div>
        {result && !fair && (
          <div className="card chart-card honest">
            <div className="eyebrow">The same data, drawn fairly</div>
            <Chart spec={item.honest} label="The same data, drawn fairly" />
          </div>
        )}
      </div>
      <div className="panel">
        <div className="card panel">
          <div className="eyebrow">Chart crime?</div>
          <p style={{ margin: 0 }}>What's wrong with this chart?</p>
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
              <div className="eyebrow">What's going on</div>
              <p className="big-answer" data-testid="answer">{label(result.answer)}</p>
              <p>{item.why}</p>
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
      A chart can be accurate in every number and still tell the wrong story: an axis that starts at 40, a second axis
      stretched to fit, a running total, a convenient window. Most of these happen by accident in a spreadsheet.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a chart from a deck, a dashboard or a flyer, with the title its maker gave it.</li>
        <li>Name the trick, or say it's fair. Then see the same data drawn honestly.</li>
        <li>100 points for the right reading. Some charts are fine, and calling them out costs points.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function ChartsGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="charts"
      title="Chart Crimes"
      skill="Reading data"
      intro={intro}
      deal={dealCharts}
      getItem={getItem}
      Round={ChartRound}
      challengeSeed={challengeSeed}
    />
  );
}
