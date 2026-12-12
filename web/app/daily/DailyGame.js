"use client";

import { useEffect, useState } from "react";
import DeckGame from "@/components/DeckGame";
import { InjectionRound } from "@/app/injection/InjectionGame";
import { LeakRound } from "@/app/leak/LeakGame";
import { GatekeeperRound } from "@/app/gatekeeper/GatekeeperGame";
import { HallucinationRound } from "@/app/hallucination/HallucinationGame";
import { InstallRound } from "@/app/install/InstallGame";
import { SpinRound } from "@/app/spin/SpinGame";
import { ChartRound } from "@/app/charts/ChartsGame";
import { BadRowsRound } from "@/app/bad-rows/BadRowsGame";
import { CostDialRound } from "@/app/cost-dial/CostDialGame";
import { RedrawRound } from "@/app/redraw/RedrawGame";
import { BuildQueryRound } from "@/app/build-query/BuildQueryGame";
import { GrantRound } from "@/app/grant/GrantGame";
import { PipelineOrderRound } from "@/app/pipeline-order/PipelineOrderGame";
import { ValueEffortRound } from "@/app/value-effort/ValueEffortGame";
import { ClassifyRound } from "@/app/classify-it/ClassifyGame";
import { MatchRound } from "@/app/match-records/MatchGame";
import { TycoonRound } from "@/app/pipeline-tycoon/TycoonGame";
import { FlowRound } from "@/app/build-the-flow/FlowGame";
import { StarRound } from "@/app/star-builder/StarGame";
import { SetupRound } from "@/app/agent-setup/SetupGame";
import { PhishRound } from "@/app/phishing-inbox/PhishGame";
import { DeclutterRound } from "@/app/declutter/DeclutterGame";
import { FixRuleRound } from "@/app/fix-the-rule/FixRuleGame";
import { FeatureRound } from "@/app/feature-or-leak/FeatureGame";
import { QuizRound } from "@/components/QuizGame";
import { LESSON_GAMES } from "@/lib/lessons";
import { dailyDeck, dailyItem, dateKey, parseRoundKey, streak, longestStreak } from "@/lib/daily";
import { loadGames } from "@/lib/client/history";

const ROUNDS = {
  injection: InjectionRound,
  leak: LeakRound,
  gatekeeper: GatekeeperRound,
  hallucination: HallucinationRound,
  install: InstallRound,
  spin: SpinRound,
  charts: ChartRound,
  "bad-rows": BadRowsRound,
  "cost-dial": CostDialRound,
  redraw: RedrawRound,
  "build-query": BuildQueryRound,
  grant: GrantRound,
  "pipeline-order": PipelineOrderRound,
  "value-effort": ValueEffortRound,
  "classify-it": ClassifyRound,
  "match-records": MatchRound,
  "pipeline-tycoon": TycoonRound,
  "build-the-flow": FlowRound,
  "star-builder": StarRound,
  "agent-setup": SetupRound,
  "phishing-inbox": PhishRound,
  "declutter": DeclutterRound,
  "fix-the-rule": FixRuleRound,
  "feature-or-leak": FeatureRound,
};

export function DailyRound(props) {
  const R = ROUNDS[props.item.game] || QuizRound;
  return (
    <>
      <div className="daily-game faint">From {LESSON_GAMES[props.item.game].name}</div>
      <R {...props} />
    </>
  );
}

const longDate = (d) =>
  new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

// Only the first finished game of the day counts (and only on the day).
export function countedDays(games) {
  return games.filter((g) => g.date && !g.practice).map((g) => g.date);
}

export default function DailyGame({ linkDate }) {
  const [today, setToday] = useState(null);
  const [games, setGames] = useState([]);
  useEffect(() => {
    setToday(dateKey());
    setGames(loadGames("daily"));
  }, []);
  if (!today) return null;

  const date = linkDate || today;
  const isToday = date === today;
  const days = countedDays(games);
  const done = games.find((g) => g.date === date && !g.practice);
  const current = streak(days, today);

  const record = (base) => {
    // Re-read: the player may have finished today's in another tab.
    const already = loadGames("daily").some((g) => g.date === date && !g.practice);
    if (!isToday || already) return null;
    return { ...base, date };
  };

  const overExtra = () => {
    const all = loadGames("daily");
    const s = streak(countedDays(all), today);
    return (
      <div className="card daily-streak">
        {isToday && !done ? (
          <p style={{ margin: 0 }}>
            <strong className="num">{s}</strong> day{s === 1 ? "" : "s"} in a row. A new puzzle is ready tomorrow.
          </p>
        ) : (
          <p style={{ margin: 0 }} className="muted">
            {isToday ? "Practice run: only your first game each day counts." : "A past puzzle: it doesn't count toward your streak."}
          </p>
        )}
      </div>
    );
  };

  const intro = (
    <>
      <p className="muted" style={{ margin: 0 }}>
        {isToday ? "Today's" : "The"} puzzle for <strong>{longDate(date)}</strong>: five rounds from five different games,
        the same for everyone. Two minutes over coffee, then compare notes.
      </p>
      <div className="stats-grid">
        <div className="card stat"><div className="eyebrow">Streak</div><div className="big num">{current}</div></div>
        <div className="card stat"><div className="eyebrow">Longest</div><div className="big num">{longestStreak(days)}</div></div>
        <div className="card stat"><div className="eyebrow">Days played</div><div className="big num">{new Set(days).size}</div></div>
      </div>
      {done && (
        <div className="card">
          <strong>Done: {done.score} of {done.maxScore}.</strong>{" "}
          <span className="muted">You can play it again for practice; it won't change your score.</span>
        </div>
      )}
      <ul className="muted daily-list">
        {dailyDeck(date).map((k) => <li key={k}>{LESSON_GAMES[parseRoundKey(k).game].name}</li>)}
      </ul>
    </>
  );

  return (
    <DeckGame
      slug="daily"
      title="Daily puzzle"
      skill="Every day"
      intro={intro}
      deal={dailyDeck}
      getItem={dailyItem}
      Round={DailyRound}
      challengeSeed={linkDate && linkDate !== today ? linkDate : null}
      fixedSeed={date}
      record={record}
      overExtra={overExtra}
    />
  );
}
