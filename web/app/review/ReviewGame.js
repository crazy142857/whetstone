"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import DeckGame from "@/components/DeckGame";
import { DailyRound } from "@/app/daily/DailyGame";
import { ALL_LESSONS } from "@/lib/lessons";
import { dailyItem, dateKey } from "@/lib/daily";
import { applyReview, dueLessons, reviewDeck, upcoming, REVIEW_ROUNDS, RIGHTS_TO_CLEAR } from "@/lib/review/schedule";
import { loadReview, saveReview, syncReview } from "@/lib/client/review";

const shortDate = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

export default function ReviewGame() {
  const [state, setState] = useState(null);
  const [today, setToday] = useState(null);
  const [hadDue, setHadDue] = useState(false);
  const lastDeck = useRef([]);
  useEffect(() => {
    const d = dateKey();
    const s = syncReview();
    setToday(d);
    setState(s);
    setHadDue(dueLessons(s, d).length > 0);
  }, []);
  if (!state) return null;

  const due = dueLessons(state, today);
  const later = upcoming(state, today);

  if (!hadDue)
    return (
      <div className="intro">
        <div>
          <div className="eyebrow">Spaced review</div>
          <h1>Review your weak spots</h1>
          <p className="muted">
            Whenever a game shows you missed a lesson, it comes back here a day later as a short review round. Get it right{" "}
            {RIGHTS_TO_CLEAR} times in a row, a few days apart, and it drops off the list.
          </p>
        </div>
        <div className="card">
          <strong>Nothing due today.</strong>{" "}
          <span className="muted">{later.length ? "Your next reviews are below." : "Play a few games; anything you miss will show up here."}</span>
        </div>
        {later.length > 0 && <Upcoming items={later} />}
        <p><Link className="btn btn-primary" href="/">Pick a game</Link></p>
      </div>
    );

  // Each finished review updates the list, lesson by lesson.
  const record = (base) => {
    let s = loadReview();
    for (const [lesson, l] of Object.entries(base.byLesson || {})) {
      // Only a due lesson moves: playing again the same day is practice.
      if (s.items[lesson] && s.items[lesson].due <= today) s = applyReview(s, lesson, l.points / l.rounds, today);
    }
    saveReview(s);
    setTimeout(() => setState(s), 0);
    return base;
  };

  const deal = (date) => {
    const deck = reviewDeck(loadReview(), date);
    if (deck.length) lastDeck.current = deck;
    return deck.length ? deck : lastDeck.current;
  };

  const intro = (
    <>
      <p className="muted" style={{ margin: 0 }}>
        Lessons you missed in earlier games, back for another go: up to {REVIEW_ROUNDS} rounds, each from a game that
        teaches it. Get one right {RIGHTS_TO_CLEAR} times in a row, a few days apart, and it drops off the list.
      </p>
      <ul className="muted daily-list" data-testid="review-due">
        {due.slice(0, REVIEW_ROUNDS).map((id) => <li key={id}>{ALL_LESSONS[id]?.title || id}</li>)}
      </ul>
      {due.length > REVIEW_ROUNDS && <p className="faint" style={{ margin: 0 }}>{due.length - REVIEW_ROUNDS} more after these.</p>}
    </>
  );

  const overExtra = (results) => {
    const s = loadReview();
    return (
      <div className="card daily-streak">
        {results.map((r) => {
          const lesson = r.lesson;
          const it = s.items[lesson];
          return (
            <p key={r.id} style={{ margin: "0 0 4px" }}>
              <strong>{ALL_LESSONS[lesson]?.title || lesson}:</strong>{" "}
              <span className="muted">{it ? `back on ${shortDate(it.due)}` : "off your list"}</span>
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <DeckGame
      slug="review"
      title="Review your weak spots"
      skill="Spaced review"
      intro={intro}
      deal={deal}
      getItem={dailyItem}
      Round={DailyRound}
      fixedSeed={today}
      record={record}
      overExtra={overExtra}
    />
  );
}

function Upcoming({ items }) {
  return (
    <div className="card">
      <div className="eyebrow">Coming back</div>
      <ul className="daily-list" style={{ margin: "6px 0 0" }}>
        {items.map((it) => (
          <li key={it.id}>
            {ALL_LESSONS[it.id]?.title || it.id} <span className="faint">{shortDate(it.due)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
