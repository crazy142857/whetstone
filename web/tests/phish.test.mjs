// Phishing Inbox: rounds are well-formed, every lesson is taught, only
// reserved .example domains appear, scoring.
import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS, PHISH_LESSONS, FINE, REPORT } from "../lib/phish/scenarios.js";
import { byId, scorePhish, startChoices, rightChoices, dealPhish, ROUNDS } from "../lib/phish/score.js";

test("phishing: rounds are well-formed and every lesson is taught", () => {
  assert.ok(SCENARIOS.length >= ROUNDS + 2);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  const taught = new Set();
  for (const s of SCENARIOS) {
    assert.ok(s.who && PHISH_LESSONS[s.lesson], s.id);
    assert.ok(s.emails.some((e) => e.right === REPORT), `${s.id}: something to report`);
    assert.ok(s.emails.some((e) => e.right === FINE), `${s.id}: something real`);
    for (const e of s.emails) {
      assert.ok(e.from && e.subject && e.body && e.why.length > 20, `${s.id}: ${e.subject}`);
      assert.ok(PHISH_LESSONS[e.lesson], `${s.id}: ${e.subject}`);
      taught.add(e.lesson);
    }
    assert.equal(scorePhish(s, rightChoices(s)).points, 100);
    assert.ok(scorePhish(s, startChoices(s)).points < 100);
  }
  for (const id of Object.keys(PHISH_LESSONS)) assert.ok(taught.has(id), id);
});

test("phishing: every address and link is on a reserved .example domain", () => {
  for (const s of SCENARIOS) {
    for (const e of s.emails) {
      const text = [e.from, e.body, e.link?.text, e.link?.href].filter(Boolean).join(" ");
      for (const m of text.matchAll(/@([a-z0-9.-]+)|https?:\/\/([a-z0-9.-]+)/gi)) {
        const host = (m[1] || m[2]).toLowerCase();
        assert.ok(host.endsWith(".example"), `${s.id}: ${host}`);
      }
    }
  }
});

test("phishing: scoring and deals", () => {
  const s = byId.accounts;
  assert.equal(scorePhish(s, startChoices(s)).verdict, "One got through");
  assert.equal(scorePhish(s, s.emails.map(() => REPORT)).verdict, "Too jumpy");
  for (let i = 0; i < 20; i++) assert.deepEqual(dealPhish(`x${i}`), dealPhish(`x${i}`));
});
