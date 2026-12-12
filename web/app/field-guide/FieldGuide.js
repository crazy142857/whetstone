"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ALL_LESSONS, GUIDES, LESSON_GAMES, lessonsOf } from "@/lib/lessons";
import { lessonTotals } from "@/lib/client/history";
import { OWASP_RISKS, OWASP_URL, LESSON_OWASP, coverage } from "@/lib/security/owasp";

// Which games teach each OWASP LLM risk, for the table at the top of the AI part.
function OwaspTable() {
  const cov = coverage();
  return (
    <details className="card owasp">
      <summary>
        <strong>How this maps to the OWASP Top 10 for LLM apps</strong>
        <span className="faint"> · the security industry's list of AI risks</span>
      </summary>
      <p className="muted">
        Whetstone teaches the side of each risk that people using AI at work can notice. Some risks are about how AI
        apps are built, and the games don't cover those yet.
      </p>
      <table className="table">
        <thead><tr><th>Risk</th><th>In plain words</th><th>Practised in</th></tr></thead>
        <tbody>
          {OWASP_RISKS.map((r) => {
            const games = [...new Set(cov[r.id].map((id) => LESSON_GAMES[ALL_LESSONS[id].game].name))];
            return (
              <tr key={r.id} id={r.id}>
                <td><strong>{r.id}</strong> {r.name}</td>
                <td className="muted">{r.plain}</td>
                <td>{games.length ? games.join(", ") : <span className="faint">Not yet</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="faint" style={{ margin: "8px 0 0", fontSize: "0.85rem" }}>
        Source: <a href={OWASP_URL}>OWASP Top 10 for LLM Applications 2025</a>.
      </p>
    </details>
  );
}

// Every lesson the deck games teach, in two parts (AI security, reading
// data), grouped by game. Lessons met on this device show a badge with the
// average score.
export default function FieldGuide() {
  const [totals, setTotals] = useState({});
  useEffect(() => setTotals(lessonTotals(Object.keys(LESSON_GAMES))), []);
  const all = Object.keys(LESSON_GAMES).flatMap((g) => lessonsOf(g));
  const met = all.filter((l) => totals[l.id]).length;

  return (
    <div className="intro" style={{ maxWidth: 760 }}>
      <div>
        <div className="eyebrow">Every lesson</div>
        <h1 style={{ fontSize: "2rem", marginTop: 4 }}>Field guide</h1>
        <p className="muted" style={{ margin: "6px 0 0" }}>
          Every lesson from the games in one place: what the trap looks like, and what to do about it.
          {met > 0 && ` You've met ${met} of ${all.length} on this device.`}
        </p>
        <p style={{ margin: "6px 0 0" }}><Link href="/glossary">Glossary: data and AI words in plain language</Link></p>
        <nav className="guide-nav" aria-label="Parts">
          {GUIDES.map((g) => <a key={g.id} href={`#part-${g.id}`}>{g.title}</a>)}
        </nav>
      </div>
      {GUIDES.map((guide) => (
        <section key={guide.id} id={`part-${guide.id}`} className="guide-part">
          <h2 className="guide-title">{guide.title}</h2>
          {guide.id === "ai-security" && <OwaspTable />}
          {Object.entries(guide.games).map(([slug, game]) => (
            <section key={slug} className="guide-section">
              <div className="row">
                <h3 className="guide-game">{game.name}</h3>
                <Link className="btn" href={game.href}>Play</Link>
              </div>
              {lessonsOf(slug).map((l) => {
                const t = totals[l.id];
                return (
                  <article key={l.id} id={l.id} className="card lesson">
                    <div className="row">
                      <h3>{l.title}</h3>
                      <span className="pills">
                        {LESSON_OWASP[l.id] && <a className="pill" href={`#${LESSON_OWASP[l.id]}`} title="OWASP Top 10 for LLM apps">OWASP {LESSON_OWASP[l.id]}</a>}
                        {t && <span className="pill">Met · {Math.round(t.points / t.rounds)} avg</span>}
                      </span>
                    </div>
                    <p>{l.summary}</p>
                    <p className="defend"><strong>What to do:</strong> {l.defend}</p>
                  </article>
                );
              })}
            </section>
          ))}
        </section>
      ))}
    </div>
  );
}
