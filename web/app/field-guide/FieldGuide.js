"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GUIDES, LESSON_GAMES, lessonsOf } from "@/lib/lessons";
import { lessonTotals } from "@/lib/client/history";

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
        <nav className="guide-nav" aria-label="Parts">
          {GUIDES.map((g) => <a key={g.id} href={`#part-${g.id}`}>{g.title}</a>)}
        </nav>
      </div>
      {GUIDES.map((guide) => (
        <section key={guide.id} id={`part-${guide.id}`} className="guide-part">
          <h2 className="guide-title">{guide.title}</h2>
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
                      {t && <span className="pill">Met · {Math.round(t.points / t.rounds)} avg</span>}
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
