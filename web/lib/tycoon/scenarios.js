// Pipeline Tycoon: pipelines, their build budgets, the safeguards on offer
// and the week they'll face. Made-up company.

export const TYCOON_LESSONS = {
  "pt-rerun": {
    game: "pipeline-tycoon",
    title: "Make loads safe to run twice",
    summary:
      "Files get resent and jobs get rerun. A load that appends rows counts them twice; a load that replaces the day's rows (or skips a file it has seen) gives the same answer however often it runs.",
    defend: "Load by day or batch, replacing rather than appending, and record which files were loaded.",
  },
  "pt-schema": {
    game: "pipeline-tycoon",
    title: "Check the shape before you load",
    summary:
      "A renamed or added column doesn't crash most loads: it quietly loads blanks or shifts values. Stopping loudly is better than a report that's wrong without anyone knowing.",
    defend: "Compare the incoming columns with the expected list and stop with an alert if they differ.",
  },
  "pt-retry": {
    game: "pipeline-tycoon",
    title: "Expect late files and down systems",
    summary:
      "Sources are late, and systems go down for maintenance. A job that runs once at a fixed time and gives up leaves an empty report and a confused morning.",
    defend: "Wait for the file, retry a few times, and alert someone only if it still hasn't come.",
  },
  "pt-quarantine": {
    game: "pipeline-tycoon",
    title: "Set bad rows aside, keep the good ones",
    summary:
      "Blank amounts, negative quantities and unknown currencies should never reach the report, but they shouldn't stop the whole load either. Quarantine them for someone to fix.",
    defend: "Validate rows on the way in; load the good ones and park the rest with a reason.",
  },
  "pt-volume": {
    game: "pipeline-tycoon",
    title: "Know what a normal day looks like",
    summary:
      "A half or empty file loads without an error. Only a check against the usual row count notices that today has a fraction of the usual sales.",
    defend: "Alert when today's rows are far from the recent average.",
  },
};

export const SCENARIOS = [
  { id: "store-sales", pipeline: "Nightly store sales load", budget: 5, offered: ["dedupe", "schema", "retry", "volume", "cpu", "bigger"], week: ["normal", "dup-file", "normal", "late-file", "half-file", "normal", "dup-file"], lesson: "pt-rerun" },
  { id: "supplier-prices", pipeline: "Supplier price list import", budget: 4, offered: ["schema", "quarantine", "currency", "retry", "cpu", "bigger"], week: ["normal", "renamed-col", "currency", "normal", "normal", "currency", "normal"], lesson: "pt-schema" },
  { id: "web-orders", pipeline: "Website orders to the warehouse", budget: 6, offered: ["replace", "dedupe", "retry", "volume", "schema", "cpu"], week: ["source-down", "normal", "rerun", "dup-file", "normal", "empty-file", "normal"], lesson: "pt-rerun" },
  { id: "stock-counts", pipeline: "Store stock counts", budget: 4, offered: ["quarantine", "volume", "dedupe", "bigger", "cpu", "schema"], week: ["negative-qty", "normal", "blank-amounts", "half-file", "normal", "negative-qty", "normal"], lesson: "pt-quarantine" },
  { id: "branch-feed", pipeline: "Branch sales feed (Malaysia and Singapore)", budget: 4, offered: ["currency", "retry", "schema", "volume", "bigger", "cpu"], week: ["currency", "late-file", "normal", "source-down", "currency", "half-file", "normal"], lesson: "pt-retry" },
  { id: "hr-extract", pipeline: "Monthly HR headcount extract", budget: 4, offered: ["schema", "volume", "replace", "retry", "cpu", "bigger"], week: ["new-col", "normal", "empty-file", "normal", "renamed-col", "normal", "normal"], lesson: "pt-schema" },
  { id: "payments", pipeline: "Card payments settlement file", budget: 5, offered: ["volume", "quarantine", "dedupe", "retry", "cpu", "bigger"], week: ["half-file", "blank-amounts", "normal", "dup-file", "empty-file", "normal", "normal"], lesson: "pt-volume" },
  { id: "month-end", pipeline: "Month-end finance load", budget: 7, offered: ["bigger", "replace", "retry", "schema", "cpu", "volume"], week: ["slow", "rerun", "normal", "late-file", "slow", "normal", "normal"], lesson: "pt-retry" },
];
