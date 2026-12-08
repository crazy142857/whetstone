"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { LEVELS } from "@/lib/grant/scenarios";
import { byId, dealGrant, scoreGrant, startLevels } from "@/lib/grant/score";

export function GrantRound({ item, onScored, onNext, isLast }) {
  const [levels, setLevels] = useState(() => startLevels(item));
  const [result, setResult] = useState(null);
  const pick = (ii, l) => !result && setLevels((ls) => ls.map((v, i) => (i === ii ? l : v)));

  const done = () => {
    const res = scoreGrant(item, levels);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.who}</span>
        <p className="situation" style={{ marginTop: 10 }}>{item.task}</p>
        <p className="muted" style={{ marginTop: 0 }}>Their current access is set. Change what doesn&apos;t fit the job.</p>
        <div className="redraw-controls">
          {item.items.map((x, ii) => (
            <div key={x.name} className="redraw-control">
              <div style={{ fontWeight: 600 }}>{x.name}</div>
              <div className="seg" role="group" aria-label={x.name}>
                {LEVELS.map((l, li) => (
                  <button
                    key={l}
                    type="button"
                    className={levels[ii] === li ? "btn seg-on" : "btn"}
                    aria-pressed={levels[ii] === li}
                    onClick={() => pick(ii, li)}
                    disabled={Boolean(result)}
                    data-testid={`level-${ii}-${li}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              {result && (
                <p className={`line-note ${result.marks[ii] ? "" : "warn"}`} style={{ padding: "6px 0 0" }}>
                  <strong>{result.marks[ii] ? "Right." : `Better: ${x.right.map((r) => LEVELS[r]).join(" or ")}.`}</strong> {x.why}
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
              <strong>None</strong>: no access. <strong>Masked</strong>: names, contact details and ids hidden, or a summary.{" "}
              <strong>Read</strong>: see the full data. <strong>Edit</strong>: see and change it.
            </p>
            <button className="btn btn-primary" onClick={done}>Grant this access</button>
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
      Most data leaks don&apos;t need a hacker: they need someone who had access they never needed. The opposite hurts too:
      too little access pushes people to exports, shared passwords and screenshots. Each round is a request. Set the access
      that lets them do the job and nothing more.
    </p>
    <div className="card">
      <ul>
        <li>Each round: a person, their task, and the access they currently have to a few datasets.</li>
        <li>Set each one to None, Masked, Read or Edit.</li>
        <li>Points for every dataset set right. Some need more access, not less.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function GrantGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="grant"
      title="Grant It"
      skill="Data security"
      intro={intro}
      deal={dealGrant}
      getItem={getItem}
      Round={GrantRound}
      challengeSeed={challengeSeed}
    />
  );
}
