"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadGames } from "@/lib/client/history";
import { dateKey, streak } from "@/lib/daily";
import { dueLessons } from "@/lib/review/schedule";
import { syncReview } from "@/lib/client/review";

// The hub's "Today" card: today's puzzle, done or not, and the streak.
export default function DailyBanner() {
  const [state, setState] = useState(null);
  useEffect(() => {
    const today = dateKey();
    const games = loadGames("daily").filter((g) => g.date && !g.practice);
    setState({ done: games.find((g) => g.date === today), streak: streak(games.map((g) => g.date), today), review: dueLessons(syncReview(), today).length });
  }, []);
  const done = state?.done;
  return (
    <section className="card today">
      <div>
        <div className="eyebrow">Today</div>
        <h2>Daily puzzle</h2>
        <p className="muted">
          {done
            ? `Done: ${done.score} of ${done.maxScore}. Back tomorrow for a new one.`
            : "Five rounds from five games, the same for everyone today. About two minutes."}
          {state?.streak > 0 && ` Streak: ${state.streak} day${state.streak === 1 ? "" : "s"}.`}
        </p>
        {state?.review > 0 && (
          <p style={{ margin: "6px 0 0" }} data-testid="review-banner">
            <Link href="/review">
              {state.review} weak spot{state.review === 1 ? "" : "s"} to review
            </Link>{" "}
            <span className="faint">(lessons you missed, back for another go)</span>
          </p>
        )}
      </div>
      <Link href="/daily" className={done ? "btn" : "btn btn-primary"}>{done ? "See today's" : "Play today's"}</Link>
    </section>
  );
}
