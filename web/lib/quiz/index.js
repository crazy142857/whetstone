// Every quiz game, one file each in lib/quiz/games/. A new quiz game is a
// file there plus a line here; its route (/<slug>), hub card, field-guide
// lessons, daily-puzzle rounds and stats come from this list.

import governance from "./games/governance.js";
import security from "./games/security.js";
import engineering from "./games/engineering.js";
import modeling from "./games/modeling.js";
import quality from "./games/quality.js";
import architecture from "./games/architecture.js";
import strategy from "./games/strategy.js";
import business from "./games/business.js";
import abtest from "./games/abtest.js";
import pickchart from "./games/pickchart.js";
import ml from "./games/ml.js";
import joins from "./games/joins.js";
import leakhunt from "./games/leakhunt.js";
import funnel from "./games/funnel.js";
import unitecon from "./games/unitecon.js";
import batchstream from "./games/batchstream.js";
import slowpricey from "./games/slowpricey.js";
import anonymous from "./games/anonymous.js";
import breach from "./games/breach.js";
import retention from "./games/retention.js";
import checks from "./games/checks.js";
import rootcause from "./games/rootcause.js";
import orchestrate from "./games/orchestrate.js";
import schemachange from "./games/schemachange.js";
import value from "./games/value.js";
import makeitstick from "./games/makeitstick.js";
import cohort from "./games/cohort.js";
import policyornot from "./games/policyornot.js";
import jailbreak from "./games/jailbreak.js";
import rollout from "./games/rollout.js";
import realfake from "./games/realfake.js";
import sqlbugs from "./games/sqlbugs.js";
import fixchart from "./games/fixchart.js";
import threshold from "./games/threshold.js";
import starschema from "./games/starschema.js";
import definitions from "./games/definitions.js";
import drift from "./games/drift.js";
import profile from "./games/profile.js";
import gaming from "./games/gaming.js";
import catalogue from "./games/catalogue.js";
import sharelinks from "./games/sharelinks.js";
import agentperms from "./games/agentperms.js";
import history from "./games/history.js";
import lineage from "./games/lineage.js";
import colour from "./games/colour.js";
import calibration from "./games/calibration.js";
import buildbuy from "./games/buildbuy.js";
import prioritise from "./games/prioritise.js";
import saythepoint from "./games/saythepoint.js";
import forecast from "./games/forecast.js";
import poisoned from "./games/poisoned.js";
import whoowns from "./games/whoowns.js";
import canvas from "./games/canvas.js";

export const QUIZZES = [jailbreak, rollout, realfake, agentperms, poisoned, strategy, prioritise, canvas, value, makeitstick, governance, whoowns, retention, policyornot, definitions, catalogue, security, anonymous, breach, sharelinks, architecture, batchstream, slowpricey, buildbuy, modeling, joins, starschema, history, engineering, orchestrate, schemachange, lineage, quality, checks, rootcause, profile, abtest, sqlbugs, calibration, business, funnel, unitecon, cohort, gaming, forecast, pickchart, fixchart, colour, saythepoint, ml, leakhunt, threshold, drift];

export const QUIZ_BY_SLUG = Object.fromEntries(QUIZZES.map((q) => [q.slug, q]));

// Lessons from every quiz, with their game attached (ids are global).
export const QUIZ_LESSONS = Object.fromEntries(
  QUIZZES.flatMap((q) => Object.entries(q.lessons).map(([id, l]) => [id, { ...l, game: q.slug }])),
);

export const QUIZ_GAMES = Object.fromEntries(QUIZZES.map((q) => [q.slug, { name: q.name, href: `/${q.slug}` }]));
