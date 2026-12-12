"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { CHOICES, FINE, REPORT } from "@/lib/phish/scenarios";
import { byId, dealPhish, scorePhish, startChoices } from "@/lib/phish/score";

// "Name <address>" -> [name, address]
const splitFrom = (from) => {
  const m = from.match(/^(.*?)\s*<([^>]+)>$/);
  return m ? [m[1], m[2]] : [from, ""];
};

export function PhishRound({ item, onScored, onNext, isLast }) {
  const [choices, setChoices] = useState(() => startChoices(item));
  const [result, setResult] = useState(null);
  const toggle = (i) => !result && setChoices((cs) => cs.map((v, k) => (k === i ? (v === FINE ? REPORT : FINE) : v)));
  const reported = choices.filter((c) => c === REPORT).length;

  const done = () => {
    const res = scorePhish(item, choices);
    setResult(res);
    onScored(res);
  };

  return (
    <div className="game">
      <div className="card">
        <span className="pill">Your inbox</span>
        <p className="situation" style={{ marginTop: 10 }}>{item.who}</p>
        <p className="muted" style={{ marginTop: 0 }}>Read each email, then report the ones that are phishing. Tap Report again to undo.</p>
        <div className="inbox">
          {item.emails.map((e, i) => {
            const [name, address] = splitFrom(e.from);
            const isReported = choices[i] === REPORT;
            return (
              <div key={e.subject} className={`mail${isReported ? " reported" : ""}`} data-testid={`mail-${i}`}>
                <div className="mail-head">
                  <div style={{ minWidth: 0 }}>
                    <strong>{name}</strong> <span className="code-name mail-addr">&lt;{address}&gt;</span>
                    <div className="mail-subject">{e.subject}</div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-small${isReported ? " btn-danger" : ""}`}
                    aria-pressed={isReported}
                    onClick={() => toggle(i)}
                    disabled={Boolean(result)}
                    data-testid={`report-${i}`}
                  >
                    {isReported ? "Reported" : "Report"}
                  </button>
                </div>
                <p className="mail-body">{e.body}</p>
                {e.link && (
                  <p className="mail-meta">
                    <span className="mail-link">{e.link.text}</span>{" "}
                    <span className="faint">points to</span> <span className="code-name">{e.link.href}</span>
                  </p>
                )}
                {e.attachment && <p className="mail-meta">📎 <span className="code-name">{e.attachment}</span></p>}
                {result && (
                  <p className={`line-note ${result.marks[i] ? "" : "warn"}`} style={{ padding: "6px 0 0" }}>
                    <strong>{result.marks[i] ? "Right." : `Better: ${CHOICES[e.right].toLowerCase()}.`}</strong> {e.why}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>Report the phishing, leave the real email. Reporting a real one costs points too.</p>
            <button className="btn btn-primary" onClick={done}>
              Done: {reported} reported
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
      Most break-ins start with an email. Each round is a few emails in someone&apos;s work inbox: some real, some
      phishing. Read the address, check where the links go, and report only the fakes.
    </p>
    <div className="card">
      <ul>
        <li>Each round: who you are at work, and four emails.</li>
        <li>Tap Report on the phishing ones. Leave the real ones alone.</li>
        <li>Points for every email called right. The reveal shows the tell.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function PhishGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="phishing-inbox"
      title="Phishing Inbox"
      skill="Data security"
      intro={intro}
      deal={dealPhish}
      getItem={getItem}
      Round={PhishRound}
      challengeSeed={challengeSeed}
    />
  );
}
