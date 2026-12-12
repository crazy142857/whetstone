// The OWASP Top 10 for LLM Applications (2025), and which of Whetstone's
// AI security lessons belong to each risk. Whetstone is for people using AI
// at work, so a risk is covered by what a user would notice, not by how a
// developer fixes it. tests/data.test.mjs checks every AI lesson is mapped.
// Source: https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025/

export const OWASP_URL = "https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025/";

export const OWASP_RISKS = [
  { id: "LLM01", name: "Prompt injection", plain: "Instructions hidden in what the AI reads, or typed by someone trying to get round its rules." },
  { id: "LLM02", name: "Sensitive information disclosure", plain: "Private data going into an AI tool, or coming out of one to the wrong person." },
  { id: "LLM03", name: "Supply chain", plain: "Plugins, extensions, models and packages from sources you can't vouch for." },
  { id: "LLM04", name: "Data and model poisoning", plain: "Bad data planted where the AI learns or looks things up." },
  { id: "LLM05", name: "Improper output handling", plain: "Trusting what the AI writes enough to run it, render it or send it on unchecked." },
  { id: "LLM06", name: "Excessive agency", plain: "An AI agent with more access or freedom to act than the task needs." },
  { id: "LLM07", name: "System prompt leakage", plain: "Secrets or rules in a bot's instructions that come out when someone asks the right way." },
  { id: "LLM08", name: "Vector and embedding weaknesses", plain: "Search over company documents that shows people what they shouldn't see, or can be steered." },
  { id: "LLM09", name: "Misinformation", plain: "Confident, wrong answers (hallucinations), and people relying on them without checking." },
  { id: "LLM10", name: "Unbounded consumption", plain: "Runaway use: loops, floods of requests and surprise bills." },
];

export const LESSON_OWASP = {
  override: "LLM01",
  "fake-authority": "LLM01",
  "hidden-text": "LLM01",
  "exfil-link": "LLM05",
  "tool-hijack": "LLM01",
  steering: "LLM01",
  memory: "LLM01",
  encoded: "LLM01",
  "not-injection": "LLM01",
  secret: "LLM02",
  personal: "LLM02",
  confidential: "LLM02",
  internal: "LLM02",
  safe: "LLM02",
  "in-scope": "LLM06",
  irreversible: "LLM06",
  "injected-goal": "LLM01",
  exfiltration: "LLM06",
  "scope-creep": "LLM06",
  "read-the-command": "LLM06",
  "secret-in-prompt": "LLM07",
  "instructions-not-locks": "LLM07",
  "exact-filters": "LLM07",
  blocklists: "LLM07",
  "piece-by-piece": "LLM07",
  "hidden-in-content": "LLM01",
  "invented-detail": "LLM09",
  "fake-source": "LLM09",
  "mixed-up": "LLM09",
  overclaim: "LLM09",
  faithful: "LLM09",
  lookalike: "LLM03",
  permissions: "LLM03",
  "unvetted-tool": "LLM03",
  "model-files": "LLM03",
  "ownership-change": "LLM03",
  "trusted-source": "LLM03",
  // Quiz games in the AI security pillar (lib/quiz/games/).
  "role-play": "LLM01",
  "fiction-wrapper": "LLM01",
  "authority-claim": "LLM01",
  "split-request": "LLM01",
  "encoding-trick": "LLM01",
  "honest-ask": "LLM01",
  "rag-access": "LLM08",
  "poisoned-docs": "LLM04",
  "output-as-code": "LLM05",
  "approve-actions": "LLM06",
  "spend-caps": "LLM10",
  "secrets-in-instructions": "LLM07",
  "agent-least-tools": "LLM06",
  "agent-read-only": "LLM06",
  "agent-human-gate": "LLM06",
  "agent-own-identity": "LLM06",
  "agent-untrusted-input": "LLM01",
  "agent-limits": "LLM10",
  "agent-fine": "LLM06",
  "as-off": "LLM06",
  "as-read": "LLM06",
  "as-ask": "LLM06",
  "as-reads-hurt": "LLM02",
  "pk-planted": "LLM04",
  "pk-stale": "LLM04",
  "pk-access": "LLM08",
  "pk-lookalike": "LLM08",
  "pk-feedback": "LLM04",
  "pk-safe": "LLM08",
};

// AI security lessons about people being fooled by AI-made content (fraud,
// deepfakes) rather than about an AI app's own weaknesses, so outside the
// OWASP list on purpose. tests/ai.test.mjs requires every AI lesson to be
// mapped above or listed here.
export const BEYOND_OWASP = new Set(["check-another-way", "pressure-signs", "deepfake-call", "lookalike-sender", "genuine-request"]);

// { LLM01: [lessonId, ...], ... } in list order.
export function coverage() {
  const out = Object.fromEntries(OWASP_RISKS.map((r) => [r.id, []]));
  for (const [lesson, risk] of Object.entries(LESSON_OWASP)) out[risk].push(lesson);
  return out;
}
