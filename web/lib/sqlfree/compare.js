// Write the Query: comparing results. Pure (no sql.js here), so it's unit
// tested; the game and the tests run the SQL and pass the results in.
// A result is { columns, values } (sql.js's exec format), or null when the
// query returned nothing.

const norm = (v) => {
  if (v === null || v === undefined) return "∅";
  if (typeof v === "number") return String(Math.round(v * 100) / 100);
  const s = String(v).trim();
  return /^-?\d+(\.\d+)?$/.test(s) ? String(Math.round(Number(s) * 100) / 100) : s;
};

export const rowsOf = (res) => (res ? res.values.map((r) => r.map(norm)) : []);

// Same rows, column names ignored. Order matters only when `ordered`.
export function sameResult(got, want, { ordered = false } = {}) {
  const a = rowsOf(got).map((r) => JSON.stringify(r));
  const b = rowsOf(want).map((r) => JSON.stringify(r));
  if (a.length !== b.length) return false;
  if (ordered) return a.every((x, i) => x === b[i]);
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((x, i) => x === sb[i]);
}

// A short hint after a wrong check, from the shapes alone.
export function hint(got, want) {
  const g = rowsOf(got);
  const w = rowsOf(want);
  if (!g.length) return "Your query returned no rows.";
  if ((g[0] || []).length !== (w[0] || []).length) return `The answer has ${w[0].length} column${w[0].length === 1 ? "" : "s"}; yours has ${g[0].length}.`;
  if (g.length !== w.length) return `The answer has ${w.length} row${w.length === 1 ? "" : "s"}; yours has ${g.length}.`;
  return "Right shape, different values.";
}

export const TRIES = 3;
export const pointsFor = (tries, right) => (right ? [100, 60, 30][tries - 1] ?? 0 : 0);

// Only one statement, and only reading: the database is thrown away after
// each round anyway, but this keeps the game about SELECT.
export function checkSql(sql) {
  const s = String(sql || "").trim().replace(/;\s*$/, "");
  if (!s) return "Type a query first.";
  if (s.includes(";")) return "One query at a time, please.";
  if (!/^(select|with)\b/i.test(s)) return "Start with SELECT (or WITH).";
  return null;
}
