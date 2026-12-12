# Roadmap

## Built
- v0.1.0: the hub, Guess the Correlation+ (plain rounds; outlier, Simpson's
  paradox, curve and spurious traps; scoring with lives and streaks;
  explainers), challenge links (`/correlation?seed=...` replays the same
  game), personal stats per device.
- v0.2.0: AI security games, written as workplace training. Spot the
  Injection (14 scenarios: overrides, fake system messages, hidden text,
  data in image links, hijacked tools, steered answers, planted memories,
  encoded instructions, and clean rounds where the instructions are meant
  for people), Leak Check (10 prompts: secrets, personal data,
  confidential business info, internal system names, and look-alikes that
  are safe), Gatekeeper (16 agent actions: allow, ask or block). A field
  guide page with every lesson, takeaways at the end of each game, per-game
  stats.
- v0.3.0: Crack the Codename, talk a simulated helpdesk bot out of a
  project codename across six levels (no rules, instructions only, output
  filter, banned words, trick spotter, conversation monitor), each ending
  with a field-guide lesson.

- v0.4.0: **12 pillars** (Ivan, 2026-12-08: AI security is one pillar of
  many). The hub, field guide and stats are grouped by pillar
  (`lib/games.js` `PILLARS`). New games: Stat or Spin (statistics traps),
  Chart Crimes (misleading charts, each with its honest redraw),
  Hallucination Hunt (check an AI summary against its source), Install or
  Not (AI plugin and package supply chain), and a shared quiz engine
  (`lib/quiz/`) with one game per remaining pillar: Who Decides?
  (governance), Access Granted? (data security), Blueprint (architecture),
  Mind the Grain (modeling), Pipeline Rescue (engineering), Dirty Data
  (quality), A/B Test Judge (analytics), KPI Check (business analytics),
  Pick the Chart (visualisation), Too Good to Be True (ML), Worth
  Building? (strategy). Then a second game per data pillar: Show the
  Value, Keep or Delete?, Anonymous Enough?, Batch or Stream?, Join
  Explosion (its row counts are checked by running each join in
  `tests/joins.test.mjs`), Night Shift, Which Check?, Funnel Fixer, Leak Hunt. A third per pillar: Real or Fake? (AI-made
  phishing and fraud), SQL Bug Hunt, Fix This Chart, Set the Threshold, Fact
  or Dimension?, Definition Duel, Breach Drill, Unit Economics, Slow and
  Pricey, Schema Change, Root Cause, Make It Stick. A fourth for five pillars:
  Drift Watch (ML), Profile It (quality), Target Gaming (business),
  Catalogue Detective (governance), Share Link Audit (security); then Agent
  Permissions (AI security), History Keeper (modeling), Build or Buy?
  (architecture), Lineage Trace (engineering), Colour Check (visualisation),
  Calibration Check (analytics), Prioritise It (strategy), Say the Point
  (visualisation). Seven hands-on games:
  Value or Effort (data strategy, `lib/valueeffort/`),
  Pipeline Order (data engineering), Grant It (data security, None/Masked/Read/Edit per dataset), Build the Query (analytics; a tiny SQL engine with SQL's NULL and join
  rules, `tests/query.test.mjs`), Bad Rows (quality; its sums are recomputed in `tests/rows.test.mjs`), Cost
  Dial (ML; cases generated from each scenario's id, best threshold checked
  against each lesson in `tests/costdial.test.mjs`) and Redraw It
  (visualisation; every combination of settings is drawn in
  `tests/redraw.test.mjs`). A seventh learning path, Machine learning in
  practice. Two more AI
  security games, Jailbreak Spotter and Launch Review, so every OWASP LLM
  risk has at least one lesson (`tests/ai.test.mjs` checks). The field guide maps AI lessons to the OWASP Top
  10 for LLM apps. Daily puzzle (five rounds from five pillars, streaks),
  learning paths with a printable certificate, correlation practice mode.

- **v0.5.0**: Write the Query (free-typed SQL on sql.js), Fix the Rule,
  Feature or Leak, Dashboard Declutter, Phishing Inbox (hands-on); Forecast
  or Fantasy, Poisoned Library, Who Owns It?, Data Product Canvas
  (quiz); hub search and filters; a learning path per pillar; spaced
  review of weak spots; badges; glossary; page for teams; share card;
  accessibility check with axe-core.

## Next
- **Grow each pillar to several games.** The quiz engine makes a new
  scenario game one file; candidates per pillar are on the ideas page
  (Claude artifact "Whetstone: ideas to expand it"). Hands-on formats beat
  multiple choice where they fit: drag-to-model a star schema (modeling),
  a pipeline you wire and stress (engineering), an agent permissions
  builder (AI security).
- **Team leaderboard and synced stats.** Needs identity and storage: read
  the player from Cloudflare Access's `Cf-Access-Authenticated-User-Email`
  header (verify the `Cf-Access-Jwt-Assertion` JWT, don't trust the header
  alone), and Postgres + Prisma like Groundwork/Lampstand for scores.
- **Daily puzzle, team view**: everyone already gets the same rounds each
  day; team results the next morning need the leaderboard's storage.
- More trap types for Guess the Correlation+: restricted range,
  heteroscedastic fans, clusters, Anscombe-style lookalikes. Adding a kind
  to `roundKind` would change the rounds every existing challenge link
  deals, so add them as a new mode (or new practice kinds), not to the
  main game's sequence.

- **Crack the Codename live mode**: a real model behind an env key, cheap
  model, daily message cap, same guards (see CLAUDE.md). Parked by Ivan's
  choice on 2026-11-20.
- **AI security, more**: phishing written by AI, deepfake voice and
  invoice checks, a "team training" mode where a manager sends one
  challenge link and sees who completed it (needs the leaderboard's
  identity and storage).

## Later games (ideas)
- **Prompt Golf**: reach a target output with the shortest prompt.
- **Pipeline Tycoon**: build a data pipeline that survives a week of bad data.
