"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PATHS, pathProgress } from "@/lib/paths";
import { GAMES } from "@/lib/games";
import { loadPathHistories } from "@/lib/client/pathHistory";

const hrefOf = (game) => (game === "daily" ? "/daily" : GAMES.find((g) => g.slug === game)?.href || "/");

// Learning paths: each one's steps, ticked off from what's been played on
// this device, with a certificate at the end.
export default function PathsClient() {
  const [hist, setHist] = useState(null);
  useEffect(() => setHist(loadPathHistories()), []);
  const card = (p) => {
        const prog = hist ? pathProgress(p, hist) : null;
        return (
          <section key={p.id} id={p.id} className="card path">
            <div className="row">
              <h2>{p.title}</h2>
              <span className="faint">About {p.minutes} minutes</span>
            </div>
            <p className="muted">{p.blurb}</p>
            {prog && (
              <div className="path-bar">
                <div className="bar" style={{ flex: 1 }}><span style={{ width: `${Math.round(prog.progress * 100)}%` }} /></div>
                <span className="faint num">{prog.doneSteps} of {p.steps.length}</span>
              </div>
            )}
            <ol className="steps">
              {p.steps.map((s, i) => {
                const st = prog?.steps[i];
                return (
                  <li key={s.game + i} className={st?.done ? "done" : ""}>
                    <span className="tick" aria-hidden="true">{st?.done ? "✓" : i + 1}</span>
                    <div>
                      <Link href={hrefOf(s.game)}>{s.goal}</Link>
                      {st && <div className="faint step-detail">{st.done ? "Done" : st.detail}</div>}
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="actions">
              {prog?.done ? (
                <Link className="btn btn-primary" href={`/certificate?path=${p.id}`}>Get your certificate</Link>
              ) : (
                <Link className="btn btn-primary" href={hrefOf((prog?.steps.find((s) => !s.done) || p.steps[0]).game)}>
                  {prog?.doneSteps ? "Continue" : "Start the path"}
                </Link>
              )}
            </div>
          </section>
        );
  };

  return (
    <div className="intro" style={{ maxWidth: 820 }}>
      <div>
        <div className="eyebrow">Learning paths</div>
        <h1 style={{ fontSize: "2rem", marginTop: 4 }}>Train with a goal</h1>
        <p className="muted" style={{ margin: "6px 0 0" }}>
          Each path is a few games with a bar to clear in each. Finish them all and print a certificate. Progress counts
          every game you've played on this device, including ones before you opened this page.
        </p>
      </div>
      <h2 className="paths-group">Across pillars</h2>
      {PATHS.filter((p) => !p.pillar).map(card)}
      <h2 className="paths-group" id="by-pillar">One path per pillar</h2>
      <p className="muted" style={{ margin: 0 }}>Every game in a pillar, in a sensible order. Good for a manager to assign to someone new to that area.</p>
      {PATHS.filter((p) => p.pillar).map(card)}
      <p className="faint" style={{ fontSize: "0.85rem", margin: 0 }}>
        Progress is saved in this browser only. Clearing site data or switching devices starts it again.
      </p>
    </div>
  );
}
