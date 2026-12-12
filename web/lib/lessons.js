// Every lesson Whetstone's deck games teach. Lesson ids share one space
// across all games (tests/data.test.mjs checks no id is used twice).
// DeckGame, the field guide and the stats page read from here, and the
// field guide groups games by pillar (lib/games.js).

import { LESSONS as SECURITY_LESSONS, SECURITY_GAMES } from "./security/lessons.js";
import { DATA_LESSONS, DATA_GAMES } from "./data/lessons.js";
import { QUIZ_LESSONS, QUIZ_GAMES } from "./quiz/index.js";
import { ROW_LESSONS } from "./rows/scenarios.js";
import { DIAL_LESSONS } from "./costdial/scenarios.js";
import { REDRAW_LESSONS } from "./redraw/scenarios.js";
import { QUERY_LESSONS } from "./query/scenarios.js";
import { GRANT_LESSONS } from "./grant/scenarios.js";
import { ORDER_LESSONS } from "./order/scenarios.js";
import { VE_LESSONS } from "./valueeffort/scenarios.js";
import { CI_LESSONS } from "./classify/scenarios.js";
import { MR_LESSONS } from "./match/scenarios.js";
import { TYCOON_LESSONS } from "./tycoon/scenarios.js";
import { FLOW_LESSONS } from "./flow/scenarios.js";
import { STAR_LESSONS } from "./starbuild/scenarios.js";
import { SETUP_LESSONS } from "./agentsetup/scenarios.js";
import { PHISH_LESSONS } from "./phish/scenarios.js";
import { SQL_LESSONS } from "./sqlfree/scenarios.js";
import { DECLUTTER_LESSONS } from "./declutter/scenarios.js";
import { FEATURE_LESSONS } from "./features/scenarios.js";
import { RULE_LESSONS } from "./fixrule/scenarios.js";

const ROW_GAMES = {
  "bad-rows": { name: "Bad Rows", href: "/bad-rows" },
  "cost-dial": { name: "Cost Dial", href: "/cost-dial" },
  redraw: { name: "Redraw It", href: "/redraw" },
  "build-query": { name: "Build the Query", href: "/build-query" },
  grant: { name: "Grant It", href: "/grant" },
  "pipeline-order": { name: "Pipeline Order", href: "/pipeline-order" },
  "value-effort": { name: "Value or Effort", href: "/value-effort" },
  "classify-it": { name: "Classify It", href: "/classify-it" },
  "match-records": { name: "Match the Records", href: "/match-records" },
  "pipeline-tycoon": { name: "Pipeline Tycoon", href: "/pipeline-tycoon" },
  "build-the-flow": { name: "Build the Flow", href: "/build-the-flow" },
  "star-builder": { name: "Star Schema Builder", href: "/star-builder" },
  "agent-setup": { name: "Set Up the Agent", href: "/agent-setup" },
  "phishing-inbox": { name: "Phishing Inbox", href: "/phishing-inbox" },
  "write-the-query": { name: "Write the Query", href: "/write-the-query" },
  "declutter": { name: "Dashboard Declutter", href: "/declutter" },
  "feature-or-leak": { name: "Feature or Leak", href: "/feature-or-leak" },
  "fix-the-rule": { name: "Fix the Rule", href: "/fix-the-rule" },
};
import { PILLARS, pillarOfGame } from "./games.js";

export const ALL_LESSONS = { ...SECURITY_LESSONS, ...DATA_LESSONS, ...QUIZ_LESSONS, ...ROW_LESSONS, ...DIAL_LESSONS, ...REDRAW_LESSONS, ...QUERY_LESSONS, ...GRANT_LESSONS, ...ORDER_LESSONS, ...VE_LESSONS, ...RULE_LESSONS, ...FEATURE_LESSONS, ...DECLUTTER_LESSONS, ...SQL_LESSONS, ...PHISH_LESSONS, ...SETUP_LESSONS, ...STAR_LESSONS, ...FLOW_LESSONS, ...TYCOON_LESSONS, ...MR_LESSONS, ...CI_LESSONS };
export const LESSON_GAMES = { ...SECURITY_GAMES, ...DATA_GAMES, ...QUIZ_GAMES, ...ROW_GAMES };

// The field guide's parts: one per pillar that has lessons, in pillar order.
export const GUIDES = PILLARS.map((p) => ({
  id: p.id,
  title: p.title,
  games: Object.fromEntries(Object.entries(LESSON_GAMES).filter(([slug]) => pillarOfGame(slug) === p.id)),
})).filter((g) => Object.keys(g.games).length > 0);

export function lessonsOf(game) {
  return Object.entries(ALL_LESSONS)
    .filter(([, l]) => l.game === game)
    .map(([id, l]) => ({ id, ...l }));
}
