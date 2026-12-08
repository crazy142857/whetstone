"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import { PATHS, pathProgress, certificateRef } from "@/lib/paths";
import { loadPathHistories } from "@/lib/client/pathHistory";
import { loadName, saveName } from "@/lib/client/name";

const longDate = (iso) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

export default function CertificateClient({ pathId }) {
  const path = PATHS.find((p) => p.id === pathId);
  const [prog, setProg] = useState(null);
  const [name, setName] = useState("");
  useEffect(() => {
    if (path) setProg(pathProgress(path, loadPathHistories()));
    setName(loadName());
  }, [path]);

  if (!path) {
    return (
      <div className="intro">
        <h1>Certificate</h1>
        <p className="muted">Pick a learning path first.</p>
        <Link className="btn btn-primary" href="/paths">Learning paths</Link>
      </div>
    );
  }
  if (!prog) return null;
  if (!prog.done) {
    return (
      <div className="intro">
        <h1>Not quite yet</h1>
        <p className="muted">
          You've done {prog.doneSteps} of {path.steps.length} steps of <strong>{path.title}</strong>. Finish the rest and
          your certificate will be here.
        </p>
        <Link className="btn btn-primary" href={`/paths#${path.id}`}>See what's left</Link>
      </div>
    );
  }

  const ref = certificateRef(name || "anonymous", path.id, prog.completedAt);
  return (
    <div className="cert-page">
      <div className="card no-print cert-controls">
        <label htmlFor="cert-name"><strong>Name on the certificate</strong></label>
        <div className="guess">
          <input
            id="cert-name"
            value={name}
            maxLength={80}
            placeholder="Your name"
            onChange={(e) => {
              setName(e.target.value);
              saveName(e.target.value);
            }}
          />
          <button className="btn btn-primary" onClick={() => window.print()} disabled={!name.trim()}>Print or save as PDF</button>
        </div>
        <p className="faint" style={{ margin: 0, fontSize: "0.85rem" }}>The name stays in this browser. Nothing is sent anywhere.</p>
      </div>
      <article className="certificate" aria-label="Certificate">
        <div className="cert-brand"><Logo /> <span>Whetstone</span></div>
        <div className="eyebrow">Certificate of completion</div>
        <p className="cert-this">This is to certify that</p>
        <h1 className="cert-name">{name.trim() || "Your name"}</h1>
        <p className="cert-this">completed the learning path</p>
        <h2 className="cert-path">{path.title}</h2>
        <p className="cert-blurb">{path.blurb}</p>
        <ul className="cert-steps">
          {prog.steps.map((s) => <li key={s.goal}>{s.goal}</li>)}
        </ul>
        <div className="cert-foot">
          <div><div className="eyebrow">Completed</div>{longDate(prog.completedAt)}</div>
          <div><div className="eyebrow">Reference</div><span className="num">{ref}</span></div>
        </div>
        <p className="cert-note">Recorded by Whetstone on the learner's own device. Practice training, not an exam.</p>
      </article>
    </div>
  );
}
