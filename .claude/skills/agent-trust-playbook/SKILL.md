---
name: agent-trust-playbook
description: Use when starting or setting up a project, correcting a mistake an agent made, adding a rule to CLAUDE.md or AGENTS.md, reviewing an agent's PR, or cleaning up code in any of Ivan's apps.
---

# Agent trust playbook

Based on Lauren Tan's (poteto) talks on shipping thousands of agent PRs a
month (AI Engineer, Nov 2026; "Trust first, then parallel", Sept 2026). The
idea: you can only run many agents once you trust their work, and trust comes
from checks built into the code, not from prose instructions.

This file is copied into each of Ivan's repos (Groundwork, Lampstand,
Touchstone, Whetstone, the website). Change all copies together.

## 1. Fix every correction as high up as you can

When an agent (or you) gets something wrong, fix it at the highest level that
works, in this order:

1. **Codebase**: change the code so the mistake is impossible (a shared
   function, a type, one API that does the right thing).
2. **Static analysis**: a lint rule, a compiler check or a test that fails.
3. **Rules**: a line in CLAUDE.md / AGENTS.md or a review bot.
4. **Skills**: a reusable procedure.
5. **Style guide**: prose advice.

A new CLAUDE.md line is a last resort. Before adding one, ask: "Can this be a
lint rule or a test instead?" If yes, write the check and keep only the *why*
in CLAUDE.md. A lint rule doesn't fix existing code; it stops the pattern
spreading.

## 2. Verification comes first

A change isn't done until the agent proves it works the way a user would see
it: run the app, click the button, check that the checkout actually checks
out. Screenshots, a short video or a test run are the evidence. If the agent
can't prove it, a human is still the tester.

- Each app should have a repeatable way to run and drive it (a Playwright
  script or e2e suite), not improvised steps each time.
- Start verification locally, where behaviour is observable, before trusting
  it in the cloud.

## 3. Give agents a feature map

Keep a list of every feature: what it does, how a user gets there (route,
menu, button) and where its code lives. Agents use it to turn a vague report
("screenshot + ???") into the right page. Reuse an existing Help or Features
page where one exists, and update the map in the same PR as the feature.

## 4. The codebase is the agent's memory

Agents copy whatever patterns they see, workarounds included. One small hack
spreads within weeks.

- Write every line as if the next agent will copy it. It will.
- Keep **one paved path** for each pattern (one way to validate input, one way
  to format money, one way to write a table). Delete the old ways rather than
  leaving both.
- Keep shared stack versions aligned across projects where practical, so an
  agent doesn't have to remember per-app differences.

## 5. Comments can be band-aids

Stale comments give agents an excuse to patch around a problem instead of
fixing it. Prefer code that explains itself and checks that enforce rules.
Keep a comment only for a *why* the code can't express, and delete it when it
stops being true.

## 6. Make the easy path the right path

Agents love shortcuts, so design the code so the shortcut is the correct way:
shared helpers that are simpler to call than doing it by hand, and lint rules
that block the hand-rolled version.

## 7. Every project needs a gardener

Regularly (e.g. weekly), look for drift: repeated workarounds, dead code,
rules in CLAUDE.md that could be checks, version differences between
projects. Fix it in one small cleanup PR.

## 8. Trust before parallel

Start with 1 to 5 agents and watch their work closely. Add more agents only
when checks catch their mistakes. More agents on top of a sloppy inner loop
just make more slop.

## 9. Review the evidence, not just the diff

In a PR, show screenshots, test results and what was checked. The reviewer
looks at the evidence first, then the risky parts of the diff.

## What stays the same

- Deploys to the Mac mini still need Ivan's typed go-ahead. No auto-merge or
  auto-deploy.
- Formal methods and team-scale automation are out of scope.
