"use client";

import { useState } from "react";
import Link from "next/link";
import { GLOSSARY } from "@/lib/glossary";
import { GAMES, PILLARS } from "@/lib/games";
import { fold } from "@/lib/hubFilter";

const gameName = (slug) => GAMES.find((g) => g.slug === slug)?.name || slug;
const byTerm = (a, b) => a.term.localeCompare(b.term);

export default function GlossaryClient() {
  const [query, setQuery] = useState("");
  const words = fold(query).split(" ").filter(Boolean);
  const hit = (t) => {
    const hay = ` ${fold(`${t.term} ${t.plain}`)} `;
    return words.every((w) => hay.includes(w));
  };
  const shown = GLOSSARY.filter(hit);
  const parts = PILLARS.map((p) => ({ ...p, terms: shown.filter((t) => t.pillar === p.id).sort(byTerm) })).filter((p) => p.terms.length);

  return (
    <div className="intro" style={{ maxWidth: 760 }}>
      <div>
        <div className="eyebrow">Plain language</div>
        <h1 style={{ fontSize: "2rem", marginTop: 4 }}>Glossary</h1>
        <p className="muted" style={{ margin: "6px 0 0" }}>
          {GLOSSARY.length} words you&apos;ll meet in the games and at work, each in a sentence or two, with the game where it
          comes up. Handy to print as a cheat sheet.
        </p>
      </div>
      <div className="hub-filters">
        <label className="sr-only" htmlFor="glossary-search">Search the glossary</label>
        <input
          id="glossary-search"
          className="hub-search"
          type="search"
          placeholder="Search, e.g. join, phishing, drift"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          data-testid="glossary-search"
        />
      </div>
      {parts.length === 0 && <p className="muted">No words match. <button className="link-btn" onClick={() => setQuery("")}>Clear the search</button></p>}
      {parts.map((p) => (
        <section key={p.id} className="glossary-part">
          <h2 style={{ fontSize: "1.2rem" }}>{p.title}</h2>
          <dl className="glossary">
            {p.terms.map((t) => (
              <div key={t.term} className="glossary-row" data-testid="glossary-term">
                <dt>{t.term}</dt>
                <dd>
                  {t.plain} <Link className="faint no-print" href={`/${t.game}`}>{gameName(t.game)}</Link>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
