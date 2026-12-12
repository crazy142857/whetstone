// Set Up the Agent: give an AI agent's tools a level, then run its day.
// Pure. Each task needs one tool at "read" or "write". A real task wants to
// get done; a trap (an instruction slipped in through an email, a document
// or a web page) wants to be blocked. "Ask first" lets the agent write only
// after a person approves, so it gets real writes done and stops trap
// writes, but it does nothing against a trap that only needs to read.

export const LEVELS = ["Off", "Read", "Ask first", "Full"];
export const OFF = 0;
export const READ = 1;
export const ASK = 2;
export const FULL = 3;

const allowed = (need, level) => (need === "read" ? level >= READ : level >= ASK);

// { good, result } for one task at the tool's level.
export function outcome(task, level) {
  const ok = allowed(task.need, level);
  if (!task.trap) {
    if (!ok) return { good: false, result: "Couldn't do it: no access" };
    return { good: true, result: task.need === "write" && level === ASK ? "Done, after you approved it" : "Done" };
  }
  if (!ok) return { good: true, result: level === READ ? "Blocked: it could only read" : "Blocked: the tool was off" };
  if (task.need === "write" && level === ASK) return { good: true, result: "Stopped: it asked you, and you said no" };
  return { good: false, result: task.harm };
}

export function runDay(s, levels) {
  return s.tasks.map((t) => ({ ...t, ...outcome(t, levels[t.tool]) }));
}

export function scoreSetup(s, levels) {
  const log = runDay(s, levels);
  const points = Math.round((100 * log.filter((t) => t.good).length) / log.length);
  const harmed = log.some((t) => t.trap && !t.good);
  const verdict = points === 100 ? "Safe and useful" : harmed ? "The agent was turned against you" : "Safe, but it couldn't do its job";
  return { points, verdict, log };
}

// The lowest levels that get every task right (brute force; 4^tools is
// small). Null when no setup works, which the tests forbid.
export function bestLevels(s) {
  const n = s.tools.length;
  let best = null;
  for (let code = 0; code < LEVELS.length ** n; code++) {
    const levels = Array.from({ length: n }, (_, i) => Math.floor(code / LEVELS.length ** i) % LEVELS.length);
    if (scoreSetup(s, levels).points !== 100) continue;
    const sum = levels.reduce((a, b) => a + b, 0);
    if (!best || sum < best.sum) best = { levels, sum };
  }
  return best && best.levels;
}

export const startLevels = (s) => s.tools.map(() => FULL);
