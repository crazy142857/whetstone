// Build the Query: a tiny SQL engine for the shapes the game uses, so a
// query built from the slots runs live in the browser with no database.
// Pure. Follows SQL's rules where the game teaches them: a comparison with
// NULL is never true, COUNT(col) skips NULLs, AVG and SUM skip NULLs, a LEFT
// JOIN keeps unmatched rows with NULLs, a join repeats a row once per match.
//
// query = {
//   from: "orders",
//   join?: { table, type: "inner" | "left", on: ["orders.customer_id", "customers.id"] } | null,
//   where?: [{ col, op: "=" | "!=" | ">=" | "is null" | "is not null", value? }],
//   groupBy?: "customers.city" | null,
//   agg: { fn: "count" | "count distinct" | "sum" | "avg", col?: "orders.amount" }  (count without col = COUNT(*))
// }

export function rowsOf(tables, name) {
  const t = tables[name];
  return t.rows.map((r) => Object.fromEntries(t.columns.map((c, i) => [`${name}.${c}`, r[i]])));
}

function nulls(tables, name) {
  return Object.fromEntries(tables[name].columns.map((c) => [`${name}.${c}`, null]));
}

function test(row, p) {
  const v = row[p.col];
  if (p.op === "is null") return v === null;
  if (p.op === "is not null") return v !== null;
  if (v === null || v === undefined) return false;
  if (p.op === "=") return v === p.value;
  if (p.op === "!=") return v !== p.value;
  if (p.op === ">=") return v >= p.value;
  throw new Error(`unknown op ${p.op}`);
}

const round2 = (x) => Math.round(x * 100) / 100;

function aggregate(rows, agg) {
  if (agg.fn === "count") return agg.col ? rows.filter((r) => r[agg.col] !== null).length : rows.length;
  const vals = rows.map((r) => r[agg.col]).filter((v) => v !== null);
  if (agg.fn === "count distinct") return new Set(vals).size;
  if (agg.fn === "sum") return vals.length ? round2(vals.reduce((a, b) => a + b, 0)) : null;
  if (agg.fn === "avg") return vals.length ? round2(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  throw new Error(`unknown aggregate ${agg.fn}`);
}

// -> { columns: [..], rows: [[..]] }, groups sorted with NULL last.
export function runQuery(tables, q) {
  let rows = rowsOf(tables, q.from);
  if (q.join) {
    const right = rowsOf(tables, q.join.table);
    const [l, r] = q.join.on;
    rows = rows.flatMap((row) => {
      const m = right.filter((x) => row[l] !== null && x[r] === row[l]);
      if (m.length) return m.map((x) => ({ ...row, ...x }));
      return q.join.type === "left" ? [{ ...row, ...nulls(tables, q.join.table) }] : [];
    });
  }
  for (const p of q.where || []) rows = rows.filter((row) => test(row, p));
  const label = aggLabel(q.agg);
  if (!q.groupBy) return { columns: [label], rows: [[aggregate(rows, q.agg)]] };
  const groups = new Map();
  for (const row of rows) {
    const k = row[q.groupBy];
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(row);
  }
  const keys = [...groups.keys()].sort((a, b) => (a === null) - (b === null) || String(a).localeCompare(String(b)));
  return { columns: [q.groupBy, label], rows: keys.map((k) => [k, aggregate(groups.get(k), q.agg)]) };
}

export function aggLabel(agg) {
  if (agg.fn === "count") return agg.col ? `COUNT(${agg.col})` : "COUNT(*)";
  if (agg.fn === "count distinct") return `COUNT(DISTINCT ${agg.col})`;
  return `${agg.fn.toUpperCase()}(${agg.col})`;
}

const lit = (v) => (typeof v === "string" ? `'${v}'` : String(v));
const cond = (p) => (p.op.startsWith("is") ? `${p.col} ${p.op.toUpperCase()}` : `${p.col} ${p.op} ${lit(p.value)}`);

export function toSql(q) {
  const lines = [`SELECT ${q.groupBy ? `${q.groupBy}, ` : ""}${aggLabel(q.agg)}`, `FROM ${q.from}`];
  if (q.join) lines.push(`${q.join.type.toUpperCase()} JOIN ${q.join.table} ON ${q.join.on[0]} = ${q.join.on[1]}`);
  if (q.where?.length) lines.push(`WHERE ${q.where.map(cond).join("\n  AND ")}`);
  if (q.groupBy) lines.push(`GROUP BY ${q.groupBy}`);
  return `${lines.join("\n")};`;
}

export const sameResult = (a, b) => JSON.stringify(a.rows) === JSON.stringify(b.rows);
