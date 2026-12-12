// Accessibility check: runs axe-core (WCAG 2 A and AA rules) on the main
// pages and on a round in play, against a running server (like e2e.mjs).
// Fails on any serious or critical finding. Usage: node tests/a11y.mjs
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = process.env.BASE || "http://localhost:3008";

const PAGES = [
  ["/", null],
  ["/paths", null],
  ["/field-guide", null],
  ["/glossary", null],
  ["/teams", null],
  ["/stats", null],
  ["/review", null],
  ["/daily", "Start"],
  ["/forecast-or-fantasy?seed=a11y", "Play the challenge"],
  ["/phishing-inbox?seed=a11y", "Play the challenge"],
  ["/write-the-query?seed=a11y", "Play the challenge"],
  ["/fix-the-rule?seed=a11y", "Play the challenge"],
  ["/declutter?seed=a11y", "Play the challenge"],
  ["/correlation?seed=a11y", "Play the challenge"],
  ["/bad-rows?seed=a11y", "Play the challenge"],
  ["/agent-setup?seed=a11y", "Play the challenge"],
  ["/star-builder?seed=a11y", "Play the challenge"],
  ["/build-the-flow?seed=a11y", "Play the challenge"],
  ["/pipeline-tycoon?seed=a11y", "Play the challenge"],
  ["/match-records?seed=a11y", "Play the challenge"],
  ["/classify-it?seed=a11y", "Play the challenge"],
  ["/cohort-check?seed=a11y", "Play the challenge"],
  ["/policy-or-not?seed=a11y", "Play the challenge"],
  ["/correlation?practice=lookalike", "Start practice"],
];

const browser = await chromium.launch();
let failures = 0;
for (const scheme of ["light", "dark"]) {
  const page = await browser.newPage({ colorScheme: scheme });
  for (const [path, start] of PAGES) {
    await page.goto(BASE + path);
    if (start) await page.getByRole("button", { name: start }).click();
    await page.waitForTimeout(300);
    await page.addScriptTag({ content: AXE });
    const res = await page.evaluate(() =>
      window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }),
    );
    for (const v of res.violations.filter((x) => ["serious", "critical"].includes(x.impact))) {
      failures += 1;
      console.log(`${scheme} ${path}: ${v.id} (${v.impact}) ${v.help}`);
      for (const n of v.nodes.slice(0, 4)) console.log(`   ${n.target.join(" ")} ${n.failureSummary.split("\n").slice(1, 2).join("")}`);
    }
  }
  await page.close();
}
await browser.close();
if (failures) {
  console.log(`${failures} serious accessibility finding(s)`);
  process.exit(1);
}
console.log(`ok: no serious accessibility findings on ${PAGES.length} pages, light and dark`);
