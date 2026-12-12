// Pipeline Tycoon deals. Pure.
import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const dealTycoon = (seed) => dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "pipeline-tycoon" });
