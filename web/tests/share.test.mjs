import test from "node:test";
import assert from "node:assert/strict";
import { shareText, square } from "../lib/share.js";

test("share: score, one square per round, and the link", () => {
  assert.deepEqual([100, 60, 30, 0].map(square), ["🟩", "🟨", "🟧", "⬜"]);
  const t = shareText("Phishing Inbox", [{ points: 100 }, { points: 75 }, { points: 0 }], "https://x.example/phishing-inbox?seed=abc");
  assert.equal(t, "Whetstone · Phishing Inbox: 175 of 300\n🟩🟨⬜\nSame rounds, your turn: https://x.example/phishing-inbox?seed=abc");
});
