// Fix the Rule: the checks are data, so they can be run, shown and tested.
// A check spec is { col, op, ... } and flags a row when the row FAILS it.
//
// ops: min (value >= v), max (value <= v), notBlank, pattern (regex source,
// whole value), oneOf (list), unique, notBefore (see below).
// unique flags a repeat (a row whose value an earlier row already had), so
// the first copy is kept, as a load would. notBefore: value >= another
// column's value (ISO dates and times compare as text).

const num = (x) => (x === "" || x == null ? NaN : Number(String(x).replace(/,/g, "")));

export function fails(spec, row, rows, columns) {
  const i = columns.indexOf(spec.col);
  if (i < 0) throw new Error(`no column ${spec.col}`);
  const v = row[i];
  switch (spec.op) {
    case "min":
      return !(num(v) >= spec.v);
    case "max":
      return !(num(v) <= spec.v);
    case "notBlank":
      return v == null || String(v).trim() === "";
    case "pattern":
      return !new RegExp(`^(?:${spec.v})$`).test(String(v ?? ""));
    case "oneOf":
      return !spec.v.includes(v);
    case "unique":
      return rows.slice(0, rows.indexOf(row)).some((r) => r[i] === v);
    case "notBefore": {
      const j = columns.indexOf(spec.v);
      if (j < 0) throw new Error(`no column ${spec.v}`);
      return String(v) < String(row[j]);
    }
    default:
      throw new Error(`unknown op ${spec.op}`);
  }
}

// choices[k] is the option index picked for rule k (0 = off). Returns, per
// row, whether any switched-on check flags it.
export function flagged(scenario, choices) {
  const { columns, rows, rules } = scenario;
  return rows.map((r) =>
    rules.some((rule, k) => {
      const opt = rule.options[choices[k] ?? 0];
      return opt?.spec ? fails(opt.spec, r.c, rows.map((x) => x.c), columns) : false;
    }),
  );
}

// Points: share of rows the rules get right (bad rows flagged, good rows
// left alone). All right is 100.
export function scoreRules(scenario, choices) {
  const f = flagged(scenario, choices);
  const marks = scenario.rows.map((r, i) => Boolean(r.bad) === f[i]);
  const caught = scenario.rows.filter((r, i) => r.bad && f[i]).length;
  const missed = scenario.rows.filter((r, i) => r.bad && !f[i]).length;
  const falseAlarms = scenario.rows.filter((r, i) => !r.bad && f[i]).length;
  const points = Math.round((100 * marks.filter(Boolean).length) / marks.length);
  const verdict = points === 100 ? "Clean catch" : missed === 0 ? "Too strict" : falseAlarms === 0 ? "Bad rows got through" : "Needs work";
  return { points, verdict, marks, flags: f, caught, missed, falseAlarms };
}

export const offChoices = (s) => s.rules.map(() => 0);
export const rightChoices = (s) => s.rules.map((r) => r.right[0]);

export const ROUNDS = 6;
