// Fix the Rule deals. Pure.
import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";
import { ROUNDS } from "./engine.js";

export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const dealRules = (seed) => dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "fix-the-rule" });
