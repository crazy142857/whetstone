// Write the Query deals. Pure.
import { SCENARIOS } from "./scenarios.js";
import { dealDeck } from "../security/deck.js";

export const ROUNDS = 6;
export const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
export const dealSql = (seed) => dealDeck(seed, SCENARIOS, { n: ROUNDS, salt: "write-the-query" });
