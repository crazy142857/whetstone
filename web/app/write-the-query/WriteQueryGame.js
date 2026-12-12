"use client";

import { useEffect, useRef, useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { SCHEMA, schemaSql } from "@/lib/sqlfree/scenarios";
import { checkSql, hint, pointsFor, sameResult, TRIES } from "@/lib/sqlfree/compare";
import { byId, dealSql } from "@/lib/sqlfree/score";

const MAX_ROWS = 50;

// sql.js is served from our own origin (scripts/copy-sqljs.mjs) and loaded
// once per page; each round gets a fresh copy of the shop's database.
let sqlPromise = null;
function loadSqlJs() {
  if (!sqlPromise) {
    sqlPromise = new Promise((resolve, reject) => {
      if (window.initSqlJs) return resolve(window.initSqlJs);
      const s = document.createElement("script");
      s.src = "/sqljs/sql-wasm.js";
      s.onload = () => resolve(window.initSqlJs);
      s.onerror = () => reject(new Error("Couldn't load the database engine"));
      document.head.appendChild(s);
    }).then((init) => init({ locateFile: (f) => `/sqljs/${f}` }));
    sqlPromise.catch(() => (sqlPromise = null));
  }
  return sqlPromise;
}

function ResultTable({ res }) {
  if (!res) return <p className="muted" style={{ margin: 0 }}>No rows.</p>;
  const shown = res.values.slice(0, MAX_ROWS);
  return (
    <div className="quiz-table-wrap">
      <table className="table quiz-table" data-testid="sql-result">
        <thead><tr>{res.columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
        <tbody>
          {shown.map((r, i) => (
            <tr key={i}>{r.map((v, j) => <td key={j}>{v === null ? <em className="faint">NULL</em> : String(v)}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {res.values.length > MAX_ROWS && <p className="quiz-table-note">Showing {MAX_ROWS} of {res.values.length} rows.</p>}
    </div>
  );
}

function Schema() {
  return (
    <details className="sql-schema">
      <summary>Tables</summary>
      <ul>
        {Object.entries(SCHEMA).map(([t, { columns, rows }]) => (
          <li key={t}>
            <span className="code-name">{t}</span> <span className="faint">({rows.length} rows)</span>:{" "}
            <span className="muted">{columns.map(([c]) => c).join(", ")}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function WriteQueryRound({ item, onScored, onNext, isLast }) {
  const db = useRef(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [sql, setSql] = useState("SELECT *\nFROM orders\nLIMIT 5;");
  const [out, setOut] = useState(null);
  const [tries, setTries] = useState(0);
  const [note, setNote] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let alive = true;
    loadSqlJs()
      .then((SQL) => {
        if (!alive) return;
        const d = new SQL.Database();
        d.run(schemaSql());
        db.current = d;
        setReady(true);
      })
      .catch((e) => alive && setLoadError(e.message));
    return () => {
      alive = false;
      db.current?.close();
      db.current = null;
    };
  }, [item.id]);

  const exec = (q) => db.current.exec(q)[0] || null;

  const run = () => {
    const problem = checkSql(sql);
    if (problem) return setOut({ error: problem });
    try {
      setOut({ res: exec(sql) });
    } catch (e) {
      setOut({ error: String(e.message || e) });
    }
  };

  const finish = (right, t) => {
    const points = pointsFor(t, right);
    const res = { points, verdict: right ? (t === 1 ? "First time" : `Right on try ${t}`) : "Here's one answer", right };
    setResult(res);
    onScored(res);
  };

  const check = () => {
    const problem = checkSql(sql);
    if (problem) return setNote(problem);
    let got;
    try {
      got = exec(sql);
    } catch (e) {
      setOut({ error: String(e.message || e) });
      return setNote("That query has an error; fix it and check again. Errors don't use up a try.");
    }
    setOut({ res: got });
    const want = exec(item.answer);
    const t = tries + 1;
    setTries(t);
    if (sameResult(got, want, { ordered: item.ordered })) return finish(true, t);
    if (t >= TRIES) return finish(false, t);
    setNote(`Not yet. ${hint(got, want)} ${TRIES - t} tr${TRIES - t === 1 ? "y" : "ies"} left.`);
  };

  const keyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      run();
    }
  };

  return (
    <div className="game">
      <div className="card">
        <span className="pill">Question</span>
        <p className="situation" style={{ marginTop: 10 }}>{item.question}</p>
        <Schema />
        <textarea
          className="sql-editor"
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          onKeyDown={keyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Your SQL"
          rows={7}
          disabled={Boolean(result)}
          data-testid="sql-input"
        />
        <div className="row" style={{ justifyContent: "flex-start", gap: 8, marginTop: 8 }}>
          <button className="btn" onClick={run} disabled={!ready || Boolean(result)}>Run</button>
          <span className="faint" style={{ fontSize: "0.85rem" }}>Ctrl or ⌘ + Enter runs it. SQLite syntax.</span>
        </div>
        {loadError && <p className="line-note warn">{loadError}. Reload the page to try again.</p>}
        {!ready && !loadError && <p className="faint">Loading the database…</p>}
        {out?.error && <p className="line-note warn" data-testid="sql-error">{out.error}</p>}
        {out?.res !== undefined && !out?.error && <ResultTable res={out.res} />}
        {result && (
          <>
            <div className="eyebrow" style={{ marginTop: 12 }}>One right answer</div>
            <pre className="quiz-code">{item.answer}</pre>
            <div className="eyebrow">The query people often write first</div>
            <pre className="quiz-code">{item.trap}</pre>
            <p className="line-note">{item.why}</p>
          </>
        )}
      </div>
      <div className="panel">
        {!result ? (
          <div className="card panel">
            <div className="eyebrow">Your call</div>
            <p style={{ margin: 0 }}>Run as often as you like. Check when you think the result answers the question.</p>
            <p className="faint" style={{ margin: 0 }}>Try {Math.min(tries + 1, TRIES)} of {TRIES}: 100 points first time, 60 second, 30 third.</p>
            <button className="btn btn-primary" onClick={check} disabled={!ready}>Check my answer</button>
            {note && <p className="line-note warn" data-testid="sql-note">{note}</p>}
            <button className="link-btn" onClick={() => finish(false, TRIES)} style={{ alignSelf: "flex-start" }}>Show me an answer</button>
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
      A small blinds-and-curtains shop: customers, products, orders, order lines and refunds. Each round is a question
      someone at the shop asks. Write the SQL, run it as often as you like, and check when you&apos;re sure. Every question
      hides one classic trap: cancelled orders, NULLs, joins that double count.
    </p>
    <div className="card">
      <ul>
        <li>Real SQL (SQLite), running in your browser. Nothing is sent anywhere.</li>
        <li>Your answer is right when its rows match, whatever you call the columns.</li>
        <li>Three checks per question. The reveal shows an answer and the query people usually write first.</li>
      </ul>
    </div>
  </>
);

const getItem = (id) => byId[id];

export default function WriteQueryGame({ challengeSeed }) {
  return (
    <DeckGame
      slug="write-the-query"
      title="Write the Query"
      skill="Data analytics"
      intro={intro}
      deal={dealSql}
      getItem={getItem}
      Round={WriteQueryRound}
      challengeSeed={challengeSeed}
    />
  );
}
