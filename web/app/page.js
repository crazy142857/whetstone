import Link from "next/link";
import { SECTIONS } from "@/lib/games";
import BestScore from "@/components/BestScore";
import DailyBanner from "@/components/DailyBanner";

function GameCard({ g }) {
  if (g.status !== "live") {
    return (
      <div className="card game-card soon">
        <div className="row">
          <span className="pill">Coming later</span>
        </div>
        <h2>{g.name}</h2>
        <p className="muted">{g.blurb}</p>
      </div>
    );
  }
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

// A pillar with no games yet isn't shown.
const LIVE = SECTIONS.filter((s) => s.games.length > 0);

export default function Hub() {
  return (
    <>
      <section className="hero">
        <div className="eyebrow">Training you'll actually play</div>
        <h1>Keep your instincts sharp.</h1>
        <p className="muted">
          Short games for the skills data work needs now, from governance and modeling to charts, experiments and using AI safely. Play a round over
          coffee, learn something from every miss, and challenge the team to beat your score.
        </p>
        <p className="hero-links">
          <Link href="/paths">Learning paths</Link> · <Link href="/field-guide">Field guide</Link>
        </p>
      </section>
      <DailyBanner />
      <nav className="pillar-nav" aria-label="Pillars">
        {LIVE.filter((s) => s.pillar).map((s) => (
          <a key={s.pillar} href={`#${s.pillar}`} className="chip">
            {s.title} <span className="muted">{s.games.length}</span>
          </a>
        ))}
      </nav>
      {LIVE.map((s) => (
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
