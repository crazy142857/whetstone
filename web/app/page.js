import Link from "next/link";
import { SECTIONS } from "@/lib/games";
import HubGames from "@/components/HubGames";
import DailyBanner from "@/components/DailyBanner";

// A pillar with no games yet isn't shown; teasers stay at the bottom.
const LIVE = SECTIONS.filter((s) => s.pillar)
  .map((s) => ({ ...s, games: s.games.filter((g) => g.status === "live") }))
  .filter((s) => s.games.length > 0);
const SOON = SECTIONS.flatMap((s) => s.games).filter((g) => g.status !== "live");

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
      <HubGames sections={LIVE} />
      {SOON.length > 0 && (
        <section className="hub-section">
          <div className="section-head"><h2>Coming later</h2></div>
          <div className="games">
            {SOON.map((g) => (
              <div key={g.slug} className="card game-card soon">
                <div className="row"><span className="pill">Coming later</span></div>
                <h2>{g.name}</h2>
                <p className="muted">{g.blurb}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
