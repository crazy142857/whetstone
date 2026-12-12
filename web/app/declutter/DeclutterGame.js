"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { CHOICES, KEEP, REMOVE } from "@/lib/declutter/scenarios";
import { byId, dealDeclutter, scoreDeclutter, startChoices } from "@/lib/declutter/score";

const KIND = { chart: "Chart", kpi: "Number", table: "Table", deco: "Widget" };

export function DeclutterRound({ item, onScored, onNext, isLast }) {
  const [choices, setChoices] = useState(() => startChoices(item));
  const [result, setResult] = useState(null);
  const toggle = (i) => !result && setChoices((cs) => cs.map((v, k) => (k === i ? (v === KEEP ? REMOVE : KEEP) : v)));
  const kept = choices.filter((c) => c === KEEP).length;

  const done = () => {
    const res = scoreDeclutter(item, choices);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.reader}</span>
        <p className="situation" style={{ marginTop: 10 }}>&ldquo;{item.question}&rdquo;</p>
        <p className="muted" style={{ marginTop: 0 }}>Tap a tile to remove it from the dashboard, tap again to bring it back.</p>
        <div className="dash">
          {item.tiles.map((x, i) => (
            <div key={x.title}>
              <button
                type="button"
                className={`dash-tile dash-${x.kind}${choices[i] === REMOVE ? " removed" : ""}`}
                aria-pressed={choices[i] === REMOVE}
                aria-label={`${x.title}: ${CHOICES[choices[i]].toLowerCase()}`}
                onClick={() => toggle(i)}
                disabled={Boolean(result)}
                data-testid={`tile-${i}`}
              >
                <span className="faint dash-kind">{KIND[x.kind]}{choices[i] === REMOVE ? " · removed" : ""}</span>
                <strong>{x.title}</strong>
                <span className="muted">{x.shows}</span>
              </button>
              {result && (
                <p className={`line-note ${result.marks[i] ? "" : "warn"}`} style={{ padding: "6px 0 0" }}>
                  <strong>{result.marks[i] ? "Right." : `Better: ${CHOICES[x.right].toLowerCase()} it.`}</strong> {x.why}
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
            <p style={{ margin: 0 }}>Keep only what helps this reader answer this question. Removing a tile they need costs points too.</p>
            <button className="btn btn-primary" onClick={done}>Publish with {kept} tile{kept === 1 ? "" : "s"}</button>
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
      Most dashboards grow by adding: one more tile for one more request. Then nobody can find the number they came for.
      Each round is a crowded dashboard, its reader and the one question they open it for. Clear away what doesn&apos;t help.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a reader, their question, and the tiles on their dashboard.</li>
        <li>Tap the tiles to remove: decoration, repeats, and detail that belongs a click away.</li>
        <li>Points for every tile decided right. Keep the comparison that makes a number readable.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function DeclutterGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="declutter"
      title="Dashboard Declutter"
      skill="Data visualisation"
      intro={intro}
      deal={dealDeclutter}
      getItem={getItem}
      Round={DeclutterRound}
      challengeSeed={challengeSeed}
    />
  );
}
