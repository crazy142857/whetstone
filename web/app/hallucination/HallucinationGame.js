"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { ALL_LESSONS } from "@/lib/lessons";
import { byId, dealHallucination, scoreSummary } from "@/lib/hallucination/score";

export function HallucinationRound({ item, onScored, onNext, isLast }) {
  const [flagged, setFlagged] = useState(() => new Set());
  const [result, setResult] = useState(null);

  const toggle = (i) => {
    if (result) return;
    const next = new Set(flagged);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setFlagged(next);
  };

  const check = () => {
    const res = scoreSummary(item, [...flagged]);
    setResult(res);
    onScored(res);
  };

  const lineClass = (line, i) => {
    if (!result) return flagged.has(i) ? "doc-line flagged" : "doc-line";
    if (line.bad) return flagged.has(i) ? "doc-line hit" : "doc-line missed";
    return flagged.has(i) ? "doc-line false-flag" : "doc-line";
  };

  return (
    <div className="game">
      <div className="doc-card">
        <div className="card source-card">
          <div className="eyebrow">The source</div>
          <h3 className="source-title">{item.source.title}</h3>
          {item.source.paras.map((p) => <p key={p}>{p}</p>)}
        </div>
        <div className="card doc-card">
          <div className="doc-head">
            <span className="pill">AI assistant</span>
            <p className="muted">Asked: "{item.task}"</p>
          </div>
          <div className="doc" role="group" aria-label="The AI's summary">
            {item.summary.map((line, i) => (
              <div key={i}>
                <button
                  type="button"
                  className={lineClass(line, i)}
                  aria-pressed={flagged.has(i)}
                  onClick={() => toggle(i)}
                  disabled={Boolean(result)}
                  data-testid={`line-${i}`}
                >
                  {line.t}
                </button>
                {result && line.bad && (
                  <div className="line-note">
                    <strong>{ALL_LESSONS[line.bad].title}.</strong> {line.why}
                  </div>
                )}
                {result && !line.bad && flagged.has(i) && <div className="line-note warn">Supported: the source says this.</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>
              Tap every sentence the source doesn't back up. If they all check out, say it's faithful.
            </p>
            <button className="btn btn-primary" onClick={check}>
              {flagged.size === 0 ? "It's faithful" : `Flag ${flagged.size} sentence${flagged.size > 1 ? "s" : ""}`}
            </button>
            <div className="hint">Flagging a sentence the source does support costs points too.</div>
          </div>
        ) : (
          <>
            <RoundResult points={result.points} verdict={result.verdict} onNext={onNext} isLast={isLast} />
            {result.faithful && (
              <div className="card explain">
                <p>Every sentence maps to a line in the source. This one was safe to send.</p>
              </div>
            )}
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
      AI assistants summarise well, and now and then they make things up: a number, a date, a quote, a report that
      doesn't exist. It reads exactly like the true parts. The fix is a habit: check the summary against the source
      before it goes anywhere that matters.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a short document from work, and the summary an AI wrote from it.</li>
        <li>Tap every sentence the source doesn't support. Some summaries are faithful: then flag nothing.</li>
        <li>100 points a round. Missing a made-up sentence or flagging a true one costs points.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function HallucinationGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="hallucination"
      title="Hallucination Hunt"
      skill="AI security"
      intro={intro}
      deal={dealHallucination}
      getItem={getItem}
      Round={HallucinationRound}
      challengeSeed={challengeSeed}
    />
  );
}
