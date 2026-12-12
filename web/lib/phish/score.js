// Phishing Inbox scoring and deals. Pure. Every email starts unreported.
import { SCENARIOS, FINE, REPORT } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const startChoices = (s) => s.emails.map(() => FINE);
export const rightChoices = (s) => s.emails.map((e) => e.right);

export function scorePhish(s, choices) {
  const marks = s.emails.map((e, i) => choices[i] === e.right);
  const points = Math.round((100 * marks.filter(Boolean).length) / marks.length);
  const missed = s.emails.some((e, i) => e.right === REPORT && choices[i] !== REPORT);
  const verdict = points === 100 ? "Inbox safe" : missed ? "One got through" : "Too jumpy";
  return { points, verdict, marks };
}

export const dealPhish = (seed) => dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "phishing-inbox" });
