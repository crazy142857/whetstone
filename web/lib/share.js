// The text "Challenge the team" copies: game, score, one square per round
// and the link to the same rounds. Pure. Squares need no colour vision to
// read: the score is in the text too.
export const square = (points) => (points >= 100 ? "🟩" : points >= 50 ? "🟨" : points > 0 ? "🟧" : "⬜");

export function shareText(title, results, url) {
  const score = results.reduce((s, r) => s + r.points, 0);
  return [`Whetstone · ${title}: ${score} of ${results.length * 100}`, results.map((r) => square(r.points)).join(""), `Same rounds, your turn: ${url}`].join("\n");
}
