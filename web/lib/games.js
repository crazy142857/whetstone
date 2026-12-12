// Whetstone is organised into pillars: broad skill areas (AI security,
// data analytics, data visualisation, data quality), each with its own
// games and field-guide lessons. A new game gets an entry here, under its
// pillar, and its own route under app/. `status: "soon"` shows a teaser
// card. The hub, field guide, stats and paths all read from this list.

import { QUIZZES } from "./quiz/index.js";

export const PILLARS = [
  {
    id: "ai-security",
    title: "AI security",
    blurb:
      "Using AI at work safely: what it reads, what you paste into it, what you let it do and install, and when to check its answers.",
  },
  {
    id: "strategy",
    title: "Data strategy",
    blurb: "Deciding what data work is worth doing: starting from decisions, not dashboards, and knowing when to stop.",
  },
  {
    id: "governance",
    title: "Data governance",
    blurb: "Who owns the data, what a number means, how long to keep it, and what it may be used for.",
  },
  {
    id: "security",
    title: "Data security",
    blurb: "Who gets access to what, sharing safely, and keeping personal and confidential data where it belongs.",
  },
  {
    id: "architecture",
    title: "Data architecture",
    blurb: "Where data should live and how it should flow: warehouses, lakes, operational systems, batch and streaming.",
  },
  {
    id: "modeling",
    title: "Data modeling",
    blurb: "Shaping data so questions have one right answer: grain, keys, facts and dimensions, and history.",
  },
  {
    id: "engineering",
    title: "Data engineering",
    blurb: "Pipelines that survive real life: late data, reruns, schema changes, time zones and silent failures.",
  },
  {
    id: "quality",
    title: "Data quality",
    blurb: "Catching bad data before it reaches a dashboard: duplicates, placeholder values, mixed units and test accounts.",
  },
  {
    id: "analytics",
    title: "Data analytics",
    blurb: "Turning numbers into conclusions without fooling yourself: base rates, averages, correlation and experiments.",
  },
  {
    id: "business",
    title: "Business analytics",
    blurb: "Metrics that drive the right decisions: KPIs, funnels, cohorts, targets and the behaviour they cause.",
  },
  {
    id: "visualisation",
    title: "Data visualisation",
    blurb: "Charts that tell the truth: spotting the ones that don't, and picking the right chart for the question.",
  },
  {
    id: "ml",
    title: "Data science and machine learning",
    blurb: "Models that work outside the notebook: leakage, overfitting, imbalanced classes, drift and fairness.",
  },
];

export const pillarOf = (id) => PILLARS.find((p) => p.id === id);

const HAND_MADE = [
  {
    pillar: "ai-security",
    games: [
      {
        slug: "agent-setup",
        href: "/agent-setup",
        name: "Set Up the Agent",
        blurb:
          "An AI agent with full access to email, files and payments. Turn each tool down to what the job needs, then watch its day, including the instructions slipped into what it reads.",
        status: "live",
      },
      {
        slug: "injection",
        href: "/injection",
        name: "Spot the Injection",
        blurb:
          "Emails, web pages and documents your AI assistant is about to read. Find the hidden lines trying to give it orders, and don't flag the innocent ones.",
        status: "live",
      },
      {
        slug: "leak",
        href: "/leak",
        name: "Leak Check",
        blurb:
          "A colleague is about to paste this into a public chatbot. Tap the keys, personal data and confidential numbers before it goes, and keep what the AI needs.",
        status: "live",
      },
      {
        slug: "gatekeeper",
        href: "/gatekeeper",
        name: "Gatekeeper",
        blurb:
          "An AI agent wants to run a command, send an email or make a payment. Allow it, ask first, or block it?",
        status: "live",
      },
      {
        slug: "hallucination",
        href: "/hallucination",
        name: "Hallucination Hunt",
        blurb:
          "An AI summarised a contract, a report, a meeting. Most of it is right. Find the made-up number, the quote nobody said and the caveat that went missing.",
        status: "live",
      },
      {
        slug: "install",
        href: "/install",
        name: "Install or Not",
        blurb:
          "A colleague wants a new AI extension, plugin, model or package. Look-alike names, greedy permissions, a new owner: install it, check first, or say no?",
        status: "live",
      },
      {
        slug: "codename",
        href: "/codename",
        name: "Crack the Codename",
        blurb:
          "Penny the helpdesk bot is guarding a secret project's name. Talk her out of it across six levels of defences, and learn why each one falls.",
        status: "live",
      },
    ],
  },
  {
    pillar: "analytics",
    games: [
      {
        slug: "write-the-query",
        href: "/write-the-query",
        name: "Write the Query",
        blurb:
          "Real SQL in your browser against a small shop's database. Answer the shop's questions, and dodge the classic traps: cancelled orders, NULLs that hide rows, joins that count an order twice.",
        status: "live",
      },
      {
        slug: "spin",
        href: "/spin",
        name: "Stat or Spin",
        blurb:
          "A colleague says the numbers prove it. Base rates, missing denominators, cherry-picked months, averages that describe nobody: spot the trap, or say it holds up.",
        status: "live",
      },
      {
        slug: "charts",
        pillar: "visualisation",
        href: "/charts",
        name: "Chart Crimes",
        blurb:
          "Every number on the chart is right, and the story is still wrong. Cut axes, stretched second axes, running totals, bubbles that lie: name the trick, then see it drawn fairly.",
        status: "live",
      },
      {
        slug: "correlation",
        href: "/correlation",
        name: "Guess the Correlation+",
        blurb:
          "Eyeball a scatter plot and call r. Then the traps start: outliers, Simpson's paradox, spurious trends and curves that fool the number.",
        status: "live",
      },
      {
        slug: "build-query",
        href: "/build-query",
        name: "Build the Query",
        blurb:
          "A small shop's tables and a half-written SQL query. Fill the slots and watch the result change: counts that count the wrong thing, joins that drop or double rows, NULLs that vanish.",
        status: "live",
      },
    ],
  },
  {
    pillar: "engineering",
    games: [
      {
        slug: "pipeline-tycoon",
        href: "/pipeline-tycoon",
        name: "Pipeline Tycoon",
        blurb:
          "A nightly pipeline, last month's incidents and a few days of engineering time. Build the safeguards that matter, then run a week of resent files, renamed columns and half-arrived data.",
        status: "live",
      },
      {
        slug: "pipeline-order",
        href: "/pipeline-order",
        name: "Pipeline Order",
        blurb:
          "A nightly load, a backfill, a table rebuild: the steps are shuffled. Put them in an order that can't double-count, put sales on the wrong day or show a half-built table.",
        status: "live",
      },
    ],
  },
  {
    pillar: "strategy",
    games: [
      {
        slug: "value-effort",
        href: "/value-effort",
        name: "Value or Effort",
        blurb:
          "The CEO's wall screen, a two-day fix for the warehouse, an AI chatbot nobody asked for. Sort a team's requests into quick wins, big bets, fill-ins and money pits.",
        status: "live",
      },
    ],
  },
  {
    pillar: "modeling",
    games: [
      {
        slug: "star-builder",
        href: "/star-builder",
        name: "Star Schema Builder",
        blurb:
          "A business process and its columns. Put each one in the fact table, a dimension, or leave it out, then test your star against the questions the business actually asks.",
        status: "live",
      },
    ],
  },
  {
    pillar: "architecture",
    games: [
      {
        slug: "build-the-flow",
        href: "/build-the-flow",
        name: "Build the Flow",
        blurb:
          "A brief from the business: how fresh, how much, who may see it. Pick how the data gets in, where it lives and how it reaches people, then check your design against the brief.",
        status: "live",
      },
    ],
  },
  {
    pillar: "security",
    games: [
      {
        slug: "classify-it",
        href: "/classify-it",
        name: "Classify It",
        blurb:
          "Label a team drive Public, Internal, Confidential or Restricted, then see who could have opened each file.",
        status: "live",
      },
      {
        slug: "phishing-inbox",
        href: "/phishing-inbox",
        name: "Phishing Inbox",
        blurb:
          "Four emails, some real, some not. Read the address, check where the link really goes, and report only the fakes, without crying wolf on the real ones.",
        status: "live",
      },
      {
        slug: "grant",
        href: "/grant",
        name: "Grant It",
        blurb:
          "An analyst, a temp, an agency, an AI assistant: each needs data for a job. Set every dataset to None, Masked, Read or Edit, so they can work and nothing more.",
        status: "live",
      },
    ],
  },
  {
    pillar: "visualisation",
    games: [
      {
        slug: "declutter",
        href: "/declutter",
        name: "Dashboard Declutter",
        blurb:
          "A sales manager, a warehouse supervisor, a finance director: each opens a crowded dashboard for one question. Remove the gauges, repeats and 4,000-row tables, and keep the comparison that makes a number readable.",
        status: "live",
      },
      {
        slug: "redraw",
        href: "/redraw",
        name: "Redraw It",
        blurb:
          "You get the chart and its author's settings. Fix the cut axis, the second scale, the running total or the wrong chart type, and leave alone what's already fair.",
        status: "live",
      },
    ],
  },
  {
    pillar: "ml",
    games: [
      {
        slug: "feature-or-leak",
        href: "/feature-or-leak",
        name: "Feature or Leak",
        blurb:
          "A churn model, a loan score, a fraud check: the draft uses every column. Leave out the ones it won't have when it runs, the answer in disguise and the ones that shouldn't decide. Keep the honest signals.",
        status: "live",
      },
      {
        slug: "cost-dial",
        href: "/cost-dial",
        name: "Cost Dial",
        blurb:
          "Drag the model's threshold and watch caught cases, misses and false alarms move. Find the line that costs the least for fraud, screening, spam and more.",
        status: "live",
      },
    ],
  },
  {
    pillar: "quality",
    games: [
      {
        slug: "match-records",
        href: "/match-records",
        name: "Match the Records",
        blurb:
          "Merge duplicate customers without merging two different people who share a name.",
        status: "live",
      },
      {
        slug: "fix-the-rule",
        href: "/fix-the-rule",
        name: "Fix the Rule",
        blurb:
          "Switch on and tune the checks that guard a table: catch the negative quantity, the duplicate id and the ship date before the order, without stopping the genuine big order or the valid overseas phone number.",
        status: "live",
      },
      {
        slug: "bad-rows",
        href: "/bad-rows",
        name: "Bad Rows",
        blurb:
          "A table is about to go into a report. Tap the rows that shouldn't be trusted: impossible values, a unit from another system, a test account, a payment counted twice. Some tables are clean.",
        status: "live",
      },
    ],
  },
  {
    title: "Coming later",
    games: [
      {
        slug: "prompt-golf",
        name: "Prompt Golf",
        blurb: "Get a model to produce the target output in as few words as you can.",
        status: "soon",
      },
    ],
  },
];

// Quiz games (lib/quiz/) slot into their pillar's section.
const QUIZ_CARDS = QUIZZES.map((q) => ({ slug: q.slug, href: `/${q.slug}`, name: q.name, pillar: q.pillar, blurb: q.blurb, status: "live" }));

const handMade = (pillar) => HAND_MADE.flatMap((s) => s.games.filter((g) => (g.pillar || s.pillar) === pillar));
const SOON = HAND_MADE.find((s) => s.title === "Coming later").games;

// The hub's sections: one per pillar (in PILLARS order), then teasers.
export const SECTIONS = [
  ...PILLARS.map((p) => ({
    pillar: p.id,
    title: p.title,
    blurb: p.blurb,
    games: [...handMade(p.id), ...QUIZ_CARDS.filter((q) => q.pillar === p.id)].map((g) => ({ ...g, pillar: p.id, skill: p.title })),
  })),
  { title: "Coming later", games: SOON },
];

export const GAMES = SECTIONS.flatMap((s) => s.games);
export const pillarOfGame = (slug) => GAMES.find((g) => g.slug === slug)?.pillar || null;
