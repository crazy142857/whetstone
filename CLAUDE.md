# CLAUDE.md: Project context for Claude Code

Read at the start of every session. Keep it current: when a decision,
gotcha or fix would otherwise have to be re-explained, put it here.

## What this is

Whetstone: browser games a small data team plays to keep sharpening data
and AI skills, and meant to work as workplace training and upskilling too
(Ivan, 2026-11-20): plain language, realistic work scenarios, clear
takeaways. Practice, not hiring: the candidate tests are Touchstone, a
separate app and repo; don't share code between them. Original games only.
`README.md` has setup and deploy, `ROADMAP.md` what's built and next.

## Decisions

- **Stack:** Next.js 16.4.6 (exact pin; `npm install next@x` writes `^x`,
  re-pin by hand), React 19.3.1, plain JS, plain CSS (`app/globals.css`,
  CSS variables with a dark-mode block). `package.json` is
  `"type": "module"` so the tests import `lib/` directly with plain Node.
- **No database and no login yet.** Games run client-side; stats are in
  localStorage (`lib/client/history.js`, every access in try/catch).
  Privacy comes from Cloudflare Access on the hostname. When a leaderboard
  needs identity, use Access's JWT (see ROADMAP.md), not a home-made login.
- **The hub is `lib/games.js`.** Games sit under one of 12 `PILLARS`
  (Ivan, 2026-12-08: AI security is one pillar of many; the others follow
  the DAMA wheel plus analytics and ML). A hand-made game is an entry in
  `HAND_MADE` plus its own route under `app/`; keep its logic pure in
  `lib/<game>/` with unit tests. The hub, field guide (`lib/lessons.js`
  `GUIDES`), stats, daily puzzle and paths all read from there, so a
  pillar with no games simply doesn't show.
- **Scenario games use the quiz engine** (`lib/quiz/`, v0.4.0): one file
  per game in `lib/quiz/games/` (`const GAME = {...}; export default GAME;`,
  lint forbids an anonymous default export) plus a line in
  `lib/quiz/index.js`. The route `/[quiz]`, hub card, lessons, daily rounds
  and e2e coverage come from that list. `tests/quiz.test.mjs` checks every
  game: at least 10 scenarios, every lesson taught, the right answer in at
  least 3 different positions, lesson ids unique across all games, slugs
  that don't clash with a folder under `app/`. A `table` may carry a `note`
  (one line shown under it). A game with `noneLabel`
  ("Nothing wrong") needs a `fair: true` lesson whose rounds have no right
  option. Put the arithmetic in the `why` so a reader can check it.
- **Hands-on deck games** (v0.4.0) use `DeckGame` with their own Round:
  Bad Rows (`lib/rows/`, tap rows; a duplicate names its original with
  `dupOf` and either copy counts), Cost Dial (`lib/costdial/`, cases are
  generated from the scenario's *id*, never a seed, so the chart is the
  same everywhere; the cost stays hidden until the player locks in) and
  Redraw It (`lib/redraw/`, each control's options are patches onto a
  `components/Chart.js` spec; "either is fine" controls aren't scored) and
  Build the Query (`lib/query/`: a tiny SQL engine, `runQuery`, that keeps
  SQL's NULL, join and COUNT rules; a round is right when its result
  matches the answer's, so equivalent queries count) and Grant It
  (`lib/grant/`: set each dataset to None/Masked/Read/Edit; scored per
  item, and some items need *more* access than they start with) and
  Pipeline Order (`lib/order/`: arrange steps with arrows; scored by the
  share of "a before b" rules kept, and the steps as listed in the file
  must be a safe order, which the test checks) and Value or Effort
  (`lib/valueeffort/`: sort a team's requests into Quick win, Big bet,
  Fill-in or Money pit; nothing starts sorted, so the lock-in button waits
  until every item has a box, and the e2e daily loop places them first).
  Their lessons are merged into `ALL_LESSONS` in `lib/lessons.js`, and
  each is in the daily pool (`lib/daily.js` plus `DailyGame`'s ROUNDS).
- **Seeded games share `lib/rng.js`.** Guess the Correlation+ is seeded: the same
  seed and round number always give the same round, which challenge links
  rely on (and a daily puzzle will). Don't use `Math.random()` inside round
  generation. Round kinds come from `roundKind` (3 plain rounds, then traps
  at rising odds, never two in a row, each trap kind once before repeats).
- **Every number in an explainer is computed from the round's points**
  (`lib/correlation/explain.js`), never from the generator's settings; the
  unit tests check that. Generators retry until the trap actually holds
  (e.g. the outlier swings r by >= 0.35, every Simpson group has the
  opposite sign to the pooled r), so keep those checks when changing one.
- **Before the guess a trap looks like any other round**: overlays (fit
  lines, group colours, the outlier ring) only appear on reveal.
- **AI security games (v0.2.0): Spot the Injection, Leak Check,
  Gatekeeper.** Hand-written scenarios (`lib/injection/scenarios.js`,
  `lib/leak/prompts.js`, `lib/gatekeeper/scenarios.js`), 8 per game dealt
  from the seed by `lib/security/deck.js`'s `dealDeck` (challenge links
  work the same way). They share `components/DeckGame.js` (intro, HUD,
  game over with takeaways, challenge link); each game supplies a `Round`
  component. Every scenario names one lesson in `lib/security/lessons.js`,
  which is also the `/field-guide` page; the unit tests check every lesson
  is taught by at least one scenario. New scenario: write it in the same
  plain, work-based voice, made-up names only, and don't use fake keys in
  a real provider's format (GitHub push protection would block the push).
  Leak Check prompts mark spans as `[[n|text]]`; each word is clickable
  so a span's boundaries aren't given away. History is per game in
  localStorage (`whetstone:<slug>:games`).
- **Crack the Codename (v0.3.0)** is a chat game, not a deck: six levels,
  each adding a defence (`lib/codename/levels.js`). Penny is a **simulated**
  bot (`simBot` in `lib/codename/engine.js`): pattern matching in
  `lib/codename/detect.js` decides which trick a message uses, and she falls
  for all of them; the guards (input word list, trick spotter, conversation
  monitor, output filter) make levels hard. Ivan chose simulated only for
  now (2026-11-20): no API key, no cost. A live mode would swap only the
  bot step (`respond({ bot })`) for a server route calling a cheap model
  with the level's `systemPrompt`, keep the same guards, and need a daily
  cap because the site is public. `tests/codename.test.mjs` cracks every
  level by the route its hints teach and checks each defence blocks the
  previous route: keep both true when changing a level. Phone layout: grid
  children need `min-width: 0`; the e2e phone check compares
  `scrollWidth` to 390, because `innerWidth` grows with the overflow.

- **v0.5.0 additions.** Write the Query (`lib/sqlfree/`) runs typed
  SQL in sql.js against a fresh copy of the shop database each round; a
  query is right when its result matches the answer's (column names
  ignored, numbers to 2 decimals), and `tests/sqlfree.test.mjs` runs every
  answer and trap through real sql.js. It isn't in the daily pool (wasm
  and typing). Spaced review (`lib/review/schedule.js`, pure; state in
  localStorage `whetstone:review`) reads every game's history since its
  last sync: a lesson under 60% is due the next day; two review rights in
  a row (3 days apart) clear it; only lessons some daily-pool round
  teaches can be reviewed, and replaying the same day changes nothing.
  Badges (`lib/badges.js`) are worked out from history, never stored:
  don't change a rule so a badge someone has disappears. Phishing Inbox
  uses only `.example` domains (a test checks), never a real company's.
- **v0.6.0 additions.** New hands-on games follow the deck pattern: Set Up
  the Agent (`lib/agentsetup/`), Star Schema Builder (`lib/starbuild/`),
  Build the Flow (`lib/flow/`), Pipeline Tycoon (`lib/tycoon/`), Match the
  Records (`lib/match/`), Classify It (`lib/classify/`). Each engine has a
  brute-force `best...` the tests use to prove every round is solvable and
  not won by a blanket answer. Choice buttons that the e2e daily loop must
  press are `box-i-k`, `col-i-k` or `stage-i-k` (it clicks option 0 of
  each); a new round type whose primary button waits for choices needs one
  of those, or a line in `tests/e2e.mjs`. More correlation traps
  (`MORE_TRAP_KINDS` in `lib/correlation/rounds.js`) are practice only:
  `TRAP_KINDS`, which `roundKind` deals from, must not change.

## Agent playbook

Shared agent skills live in `crazy142857/agent-skills`, loaded here as a
Claude Code plugin (`.claude/settings.json`). Follow its
`agent-trust-playbook` skill (from Lauren Tan's talk on shipping many agent
PRs). In short: fix a mistake as high up as you can (the code itself, then a
lint rule or test, then a line in this file), so before adding a rule here,
check whether it can be a check instead. Prove a change works the way a user
would see it. Change shared skills in that repo, never by copying one here.

## Tests

From `web/`: `npm run lint` (zero warnings), `npm test` (unit, no build
needed; GitHub runs both on every PR, `.github/workflows/checks.yml`), then `npx next build && npx next start -p 3008 &` and
`npm run test:e2e` (Playwright via `createRequire`, since the package is
ESM; plays a full game, checks every round type's reveal, no phone
horizontal scroll, no page errors) and `npm run test:a11y` (axe-core,
WCAG 2.1 A/AA, light and dark; fails on serious findings, so keep faint
text on `--ink-3`, which is tuned to 4.5:1, rather than a lighter grey).
Build with `npm run build` (or run `node scripts/copy-sqljs.mjs` first):
it copies sql.js into the git-ignored `public/sqljs/` for Write the Query.
`tests/suite.test.mjs` fails if a `tests/*.test.mjs` file isn't in
`npm test`, or a listed one doesn't exist (`node --test` skips it
silently).

## Deploy

Build, test, commit, then `GIT_SHA=$(git rev-parse --short HEAD) docker
compose up -d --build`. Host port 3008. After a dependency change,
regenerate `web/package-lock.json` with the container's npm (`docker run
--rm -v "$PWD":/app -w /app node:26-alpine npm install --package-lock-only
--ignore-scripts`). Deploys to the Mac mini need Ivan's written go-ahead
in the thread.
