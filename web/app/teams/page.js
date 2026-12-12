import Link from "next/link";
import { GAMES, PILLARS } from "@/lib/games";
import { PATHS } from "@/lib/paths";
import { GLOSSARY } from "@/lib/glossary";

export const metadata = { title: "Whetstone for teams" };

const STEPS = [
  {
    title: "Two minutes at stand-up",
    body: "Everyone plays the daily puzzle: five rounds from five pillars, the same for everyone that day. Compare scores, then talk about the round most people missed. That conversation is where the learning sticks.",
    href: "/daily",
    link: "Today's puzzle",
  },
  {
    title: "Challenges in the team chat",
    body: "After any game, \"Challenge the team\" copies your score and a link to the exact same rounds. Paste it in the chat; everyone plays the same game and can argue about the same answers.",
    href: "/phishing-inbox",
    link: "Try one: Phishing Inbox",
  },
  {
    title: "A path for each new joiner",
    body: "Learning paths are a few games with a score to reach in each. Give a new analyst the Data analytics or Data quality path in their first month; they print a certificate when they finish.",
    href: "/paths",
    link: "See the paths",
  },
  {
    title: "Weak spots come back",
    body: "Any lesson someone misses comes back a day later as a short review round, and again a few days after, until they get it right twice. Nobody has to plan it.",
    href: "/review",
    link: "How review works",
  },
  {
    title: "A shared vocabulary",
    body: "The field guide has every lesson in one page and the glossary explains the words in a sentence each. Both print cleanly, for a wall or a workshop handout.",
    href: "/glossary",
    link: "Open the glossary",
  },
];

const MONTH = [
  ["Week 1", "Everyone plays the daily puzzle each morning; pick one AI security game to play together on Friday."],
  ["Week 2", "Each person picks the pillar closest to their work and starts its path."],
  ["Week 3", "Run a challenge link in the chat on Monday and discuss the hardest round on Friday."],
  ["Week 4", "Everyone checks My stats and their review list; share one lesson that changed how you work."],
];

export default function Page() {
  return (
    <div className="intro" style={{ maxWidth: 760 }}>
      <div>
        <div className="eyebrow">For teams</div>
        <h1 style={{ fontSize: "2rem", marginTop: 4 }}>Sharpen the whole team, a few minutes a day</h1>
        <p className="muted" style={{ margin: "6px 0 0" }}>
          {GAMES.length} short games across {PILLARS.length} pillars of data and AI work, from spotting a phishing email to
          writing real SQL. Plain language, real work situations, and a takeaway after every round. No accounts to set up.
        </p>
      </div>
      <div className="stats-grid">
        <div className="card stat"><div className="eyebrow">Games</div><div className="big num">{GAMES.length}</div></div>
        <div className="card stat"><div className="eyebrow">Learning paths</div><div className="big num">{PATHS.length}</div></div>
        <div className="card stat"><div className="eyebrow">Glossary words</div><div className="big num">{GLOSSARY.length}</div></div>
      </div>
      {STEPS.map((s) => (
        <section key={s.title} className="card">
          <h2 style={{ fontSize: "1.15rem", margin: 0 }}>{s.title}</h2>
          <p className="muted" style={{ margin: "6px 0 8px" }}>{s.body}</p>
          <Link href={s.href}>{s.link}</Link>
        </section>
      ))}
      <section className="card">
        <h2 style={{ fontSize: "1.15rem", margin: 0 }}>A first month, if you want a plan</h2>
        <dl className="glossary" style={{ marginTop: 10 }}>
          {MONTH.map(([w, t]) => (
            <div key={w} className="glossary-row">
              <dt>{w}</dt>
              <dd>{t}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="card">
        <h2 style={{ fontSize: "1.15rem", margin: 0 }}>Privacy</h2>
        <p className="muted" style={{ margin: "6px 0 0" }}>
          There are no accounts. Scores, paths and review lists are kept in each person&apos;s own browser and never sent
          anywhere, so nobody (managers included) can see someone else&apos;s results unless they share them.
        </p>
      </section>
      <p><Link className="btn btn-primary" href="/">Browse the games</Link></p>
    </div>
  );
}
