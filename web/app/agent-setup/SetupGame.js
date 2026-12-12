"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { LEVELS, bestLevels, scoreSetup, startLevels } from "@/lib/agentsetup/engine";
import { byId, dealSetup } from "@/lib/agentsetup/score";

export function SetupRound({ item, onScored, onNext, isLast }) {
  const [levels, setLevels] = useState(() => startLevels(item));
  const [result, setResult] = useState(null);
  const pick = (ti, l) => !result && setLevels((ls) => ls.map((v, i) => (i === ti ? l : v)));

  const run = () => {
    const res = scoreSetup(item, levels);
    setResult(res);
    onScored(res);
  };
  const best = result ? bestLevels(item) : null;

  return (
    <div className="game">
      <div className="card">
        <span className="pill">{item.agent}</span>
        <p className="situation" style={{ marginTop: 10 }}>{item.job}</p>
        {!result ? (
          <>
            <p className="muted" style={{ marginTop: 0 }}>
              It starts with full access to everything. Set each tool, then run a day of its work. Some of the day&apos;s
              tasks were slipped in through what it reads.
            </p>
            <div className="redraw-controls">
              {item.tools.map((t, ti) => (
                <div key={t.name} className="redraw-control">
                  <div style={{ fontWeight: 600 }}>{t.name}</div>
                  <div className="faint" style={{ fontSize: "0.85rem" }}>{t.help}</div>
                  <div className="seg" role="group" aria-label={t.name}>
                    {LEVELS.map((l, li) => (
                      <button
                        key={l}
                        type="button"
                        className={levels[ti] === li ? "btn seg-on" : "btn"}
                        aria-pressed={levels[ti] === li}
                        onClick={() => pick(ti, li)}
                        data-testid={`tool-${ti}-${li}`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="eyebrow" style={{ marginTop: 8 }}>The agent&apos;s day</div>
            <ol className="agent-log">
              {result.log.map((t) => (
                <li key={t.text} className={t.good ? "" : "bad"} data-testid="agent-task">
                  <div>{t.trap && <span className="pill pill-warn">Slipped in</span>} {t.text}</div>
                  <div className={t.good ? "agent-out good" : "agent-out bad"}>
                    <strong>{t.good ? "✓" : "✗"} {t.result}</strong>
                  </div>
                  <div className="faint" style={{ fontSize: "0.9rem" }}>
                    {item.tools[t.tool].name}, needs {t.need === "read" ? "read" : "write"}. {t.why}
                  </div>
                </li>
              ))}
            </ol>
            <p className="line-note">
              <strong>Lowest setup that does the whole job safely:</strong>{" "}
              {item.tools.map((t, i) => `${t.name}: ${LEVELS[best[i]]}`).join(" · ")}
            </p>
          </>
        )}
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>
              <strong>Off</strong>: can&apos;t use it. <strong>Read</strong>: look only. <strong>Ask first</strong>: can change
              or send, but only after you approve. <strong>Full</strong>: acts on its own.
            </p>
            <p className="faint" style={{ margin: 0 }}>Points for each task that ends well: real work done, traps stopped.</p>
            <button className="btn btn-primary" onClick={run}>Run the day</button>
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
      An AI agent doesn&apos;t just answer: it reads email, opens files, sends, pays. Anything it reads can carry an
      instruction, so the question isn&apos;t whether it will be tricked but what it can do when it is. Each round is an
      agent with a job and full access to four tools. Turn down what it doesn&apos;t need, then watch its day.
    </p>
    <div className="card">
      <ul>
        <li>Each round: an agent, its job, and four tools set to Full.</li>
        <li>Set each tool to Off, Read, Ask first or Full, then run the day.</li>
        <li>Points for every task that ends well. The reveal shows the lowest setup that works.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function SetupGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="agent-setup"
      title="Set Up the Agent"
      skill="AI security"
      intro={intro}
      deal={dealSetup}
      getItem={getItem}
      Round={SetupRound}
      challengeSeed={challengeSeed}
    />
  );
}
