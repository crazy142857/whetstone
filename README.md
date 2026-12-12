# Whetstone

Short browser games that keep a small data team's skills sharp: practice,
not hiring (the hiring tests are a separate app, Touchstone). Original games
only.

The first game is **Guess the Correlation+**: each round shows a scatter
plot and you guess Pearson's r. After three warm-up rounds, traps appear:
an outlier that swings r, Simpson's paradox, spurious correlations between
unrelated trending series, and curves with r near zero. Every round ends
with a short "what just happened" explainer built from that round's own
numbers.

**AI security** games (v0.2.0), for anyone using AI at work, written as
short training: **Spot the Injection** (find the lines in an email, page
or document that try to give an AI assistant orders), **Leak Check** (tap
what shouldn't go into a public chatbot) and **Gatekeeper** (allow, ask or
block an AI agent's next action), plus **Crack the Codename** (v0.3.0:
talk a simulated helpdesk bot out of a secret across six levels of
defences; no API key, it's scripted). Each round ends with what to look for
next time, and `/field-guide` collects every lesson.

Since v0.4.0 the games are organised into **12 pillars**, the DAMA wheel
plus AI and analytics: AI security, data strategy, governance, security,
architecture, modeling, engineering, quality, analytics, business
analytics, visualisation, and data science and machine learning. Each
pillar has its own games and field-guide lessons. v0.4.0 added Stat or
Spin, Chart Crimes, Hallucination Hunt and Install or Not, seven hands-on
games (Pipeline Order: put a data job's steps in a safe order; Grant It: set each dataset's access for a job; Build the Query: fill a SQL query's slots and watch it run; Bad Rows: tap the rows you wouldn't trust; Cost Dial: drag a
model's threshold to the cheapest line; Redraw It: fix a misleading chart
with its own settings; Value or Effort: sort a team's requests into quick
wins, big bets, fill-ins and money pits), plus forty-seven
scenario games on a shared quiz engine, at least three per pillar (for
example Jailbreak Spotter, Real or Fake?, Breach Drill, Slow and Pricey,
Fact or Dimension?, Schema Change, Root Cause, SQL Bug Hunt, Unit
Economics, Fix This Chart, Set the Threshold, Make It Stick, Drift Watch,
Profile It, Target Gaming, Catalogue Detective, Share Link Audit, Agent
Permissions, History Keeper, Build or Buy?, Lineage Trace, Colour Check,
Calibration Check, Prioritise It, Say the Point; the hub lists
them all), a daily
puzzle with streaks, learning paths with a printable certificate, and a
practice mode for each correlation trap.

v0.5.0 brought it to 74 games. Six new hands-on games: Write the Query
(type real SQL, run in the browser by sql.js, against a small shop
database), Fix the Rule (tune data-quality rules until they catch only the
bad rows), Feature or Leak (pick a model's inputs without leaking the
answer), Dashboard Declutter (remove what doesn't help the reader),
Phishing Inbox (report the fakes, leave the real email) and four new
scenario games: Forecast or Fantasy, Poisoned Library (AI search over
company documents, OWASP LLM04/LLM08), Who Owns It? and Data Product
Canvas. Around them: hub search and filters, a learning path per pillar,
spaced review of weak spots (`/review`), badges on My stats, a glossary
(`/glossary`), a page for teams (`/teams`), a share card for challenge
links, and an automatic accessibility check (`npm run test:a11y`).

v0.6.0 adds eight games (80 on the hub), six of them hands-on builders:
Set Up the Agent (give an AI agent tool access, then watch a day of tasks,
some of them traps), Star Schema Builder (place columns in fact and
dimension tables, then see which questions the model answers), Build the
Flow (pick ingest, storage and serving to meet a brief on freshness, cost
and access), Pipeline Tycoon (buy safeguards within a budget and survive a
week of messy loads), Match the Records (merge duplicate customers without
merging two people) and Classify It (label a team drive's files and see who
could open each). Two scenario games: Cohort Check (retention tables) and
Policy or Not? (policy, standard, procedure or guideline). Guess the
Correlation+ gets "More traps" in practice: restricted range, fan-shaped
spread, clusters, same r with a different picture, and a mixed mode. The
main game's rounds, and so its challenge links, are unchanged.

## Stack

Next.js 16.4.6 (exact pin), React 19.3.1, plain JavaScript and CSS, Node 26
in the container. No database yet: each game is pure client-side code, and
personal stats live in the browser's localStorage. See `ROADMAP.md` for
when that changes (team leaderboard).

## Develop

```bash
cd web
npm ci
npm run dev            # http://localhost:3008
npm run lint
npm test               # unit tests: correlation engine, AI security content and scoring
npx next build && npx next start -p 3008 &
npm run test:e2e       # plays a full game in Chromium, saves screenshots to web/shots/
```

## Deploy (Mac mini)

Host port **3008** (Groundwork 3002, Lampstand 3004, Touchstone 3006).

1. `cp .env.example .env` and fill in `CLOUDFLARE_TUNNEL_TOKEN` for a new
   tunnel (or add a public hostname to an existing one pointing at
   `http://web:3000`). Keep the token in 1Password "Claude Apps".
2. Put the hostname behind a **Cloudflare Access** application (email
   one-time PIN, the team's emails). The app has no login of its own, so
   Access is what keeps it private.
3. `GIT_SHA=$(git rev-parse --short HEAD) docker compose up -d --build`
4. `curl -s http://127.0.0.1:3008/api/health` -> `{"status":"ok"}`

The container runs read-only as the `node` user.
