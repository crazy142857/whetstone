"use client";

import { useState } from "react";
import DeckGame, { LessonCard, RoundResult } from "@/components/DeckGame";
import { QUIZ_BY_SLUG } from "@/lib/quiz";
import { quizItem } from "@/lib/quiz/items";
import { dealQuiz, scoreQuiz, NONE_CHOICE } from "@/lib/quiz/engine";
import { pillarOf } from "@/lib/games";

// A scenario shows one `table`, or several `tables` (each with a title).
const tablesOf = (item) => item.tables || (item.table ? [item.table] : []);

// One round of any quiz game. `item.quiz` names the game, for its question
// and its "nothing wrong" label.
export function QuizRound({ item, onScored, onNext, isLast }) {
  const game = QUIZ_BY_SLUG[item.quiz];
  const [result, setResult] = useState(null);
  const choices = [...item.options.map((o, i) => ({ i, t: o.t })), ...(game.noneLabel ? [{ i: NONE_CHOICE, t: game.noneLabel }] : [])];
  const label = (i) => choices.find((c) => c.i === i).t;

  const choose = (i) => {
    if (result) return;
    const res = scoreQuiz(item, i);
    setResult(res);
    onScored(res);
  };
  const cls = (i) => {
    if (!result) return "btn option";
    if (i === result.answer) return "btn option right";
    if (i === result.choice) return "btn option wrong";
    return "btn option";
  };

  return (
    <div className="game">
      <div className="card doc-card">
        <div className="doc-head"><span className="pill">{item.source}</span></div>
        <p className="situation">{item.situation}</p>
        {item.facts?.length > 0 && (
          <>
            <div className="eyebrow">Worth knowing</div>
            <ul className="facts">{item.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          </>
        )}
        {tablesOf(item).map((t, k) => (
          <div className="quiz-table-wrap" key={k}>
            {t.title && <div className="eyebrow quiz-table-title">{t.title}</div>}
            <table className="table quiz-table">
              <thead><tr>{t.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {t.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}
              </tbody>
            </table>
            {t.note && <p className="quiz-table-note">{t.note}</p>}
          </div>
        ))}
        {item.code && <pre className="quiz-code">{item.code}</pre>}
      </div>
      <div className="panel">
        <div className="card panel">
          <div className="eyebrow">{game.name}</div>
          {/* A situation that already ends in a question doesn't need the game's. */}
          <p style={{ margin: 0 }}>{item.question || (item.situation.trim().endsWith("?") ? "Pick one." : game.question)}</p>
          <div className="options" role="group" aria-label="Your answer">
            {choices.map((c) => (
              <button key={c.i} className={cls(c.i)} onClick={() => choose(c.i)} disabled={Boolean(result)} data-choice={c.i}>
                {c.t}
              </button>
            ))}
          </div>
        </div>
        {result && (
          <>
            <RoundResult points={result.points} verdict={result.verdict} onNext={onNext} isLast={isLast} />
            <div className="card explain">
              <div className="eyebrow">Best answer</div>
              <p className="big-answer" data-testid="answer">{label(result.answer)}</p>
              <p>{item.why}</p>
            </div>
            <LessonCard lesson={item.lesson} />
          </>
        )}
      </div>
    </div>
  );
}

export default function QuizGame({ slug, challengeSeed }) {
  const game = QUIZ_BY_SLUG[slug];
  const intro = (
    <>
      <p className="muted" style={{ margin: 0 }}>{game.intro}</p>
      <div className="card">
        <ul>{game.how.map((h) => <li key={h}>{h}</li>)}</ul>
      </div>
    </>
  );
  return (
    <DeckGame
      slug={slug}
      title={game.name}
      skill={pillarOf(game.pillar).title}
      intro={intro}
      deal={(seed) => dealQuiz(game, seed)}
      getItem={(id) => quizItem(slug, id)}
      Round={QuizRound}
      challengeSeed={challengeSeed}
    />
  );
}
