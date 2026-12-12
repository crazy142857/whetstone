"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BestScore from "@/components/BestScore";
import { loadGames } from "@/lib/client/history";
import { countGames, filterSections } from "@/lib/hubFilter";

function GameCard({ g }) {
  return (
    <div className="card game-card">
      <div className="row">
        <span className="pill">{g.skill}</span>
        <BestScore game={g.slug} />
      </div>
      <h2>{g.name}</h2>
      <p className="muted">{g.blurb}</p>
      <div>
        <Link href={g.href} className="btn btn-primary">Play</Link>
      </div>
    </div>
  );
}

const SHOW = [
  ["all", "All games"],
  ["new", "Not played yet"],
  ["played", "Played"],
];

export default function HubGames({ sections }) {
  const [query, setQuery] = useState("");
  const [pillar, setPillar] = useState("all");
  const [show, setShow] = useState("all");
  const [played, setPlayed] = useState(() => new Set());
  useEffect(() => {
    const all = sections.flatMap((s) => s.games.map((g) => g.slug));
    setPlayed(new Set(all.filter((slug) => loadGames(slug).length > 0)));
  }, [sections]);

  const shown = useMemo(() => filterSections(sections, { query, pillar, show, played }), [sections, query, pillar, show, played]);
  const total = countGames(sections);
  const n = countGames(shown);
  const filtering = query || pillar !== "all" || show !== "all";
  const reset = () => {
    setQuery("");
    setPillar("all");
    setShow("all");
  };

  return (
    <>
      <div className="hub-filters">
        <input
          type="search"
          className="hub-search"
          placeholder={`Search ${total} games, e.g. "SQL", "charts", "privacy"`}
          aria-label="Search games"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select aria-label="Show" value={show} onChange={(e) => setShow(e.target.value)} className="hub-select">
          {SHOW.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <nav className="pillar-nav" aria-label="Pillars">
        <button type="button" className="chip" aria-pressed={pillar === "all"} onClick={() => setPillar("all")}>
          All pillars <span className="muted">{total}</span>
        </button>
        {sections.filter((s) => s.pillar).map((s) => (
          <button key={s.pillar} type="button" className="chip" aria-pressed={pillar === s.pillar} onClick={() => setPillar(pillar === s.pillar ? "all" : s.pillar)}>
            {s.title} <span className="muted">{s.games.length}</span>
          </button>
        ))}
      </nav>
      {filtering && (
        <p className="muted" data-testid="hub-count">
          {n === 0 ? "No games match." : `${n} of ${total} games.`}{" "}
          <button type="button" className="link-btn" onClick={reset}>Clear filters</button>
        </p>
      )}
      {shown.map((s) => (
        <section key={s.title} id={s.pillar} className="hub-section">
          <div className="section-head">
            <h2>{s.title}</h2>
            {s.blurb && <p className="muted">{s.blurb}</p>}
          </div>
          <div className="games">
            {s.games.map((g) => <GameCard key={g.slug} g={g} />)}
          </div>
        </section>
      ))}
    </>
  );
}
