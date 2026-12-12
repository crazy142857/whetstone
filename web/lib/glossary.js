// The glossary: data and AI words in plain language, each pointing to the
// game where it comes up. Pure data; tests/glossary.test.mjs checks the
// pillars and games exist and terms aren't repeated.

export const GLOSSARY = [
  // AI security
  { term: "Prompt injection", pillar: "ai-security", game: "injection", plain: "Instructions hidden in something an AI reads (an email, a web page, a document) that it follows as if you'd typed them." },
  { term: "Jailbreak", pillar: "ai-security", game: "jailbreak", plain: "Wording a request (role-play, fiction, 'for research') so an AI ignores its own rules." },
  { term: "Hallucination", pillar: "ai-security", game: "hallucination", plain: "A confident, made-up answer from an AI: a fake source, a wrong number, a detail that was never in the document." },
  { term: "System prompt", pillar: "ai-security", game: "codename", plain: "The hidden instructions a company gives its chatbot. Not a safe place for secrets: people can talk it into repeating them." },
  { term: "AI agent", pillar: "ai-security", game: "agent-permissions", plain: "An AI that takes actions (sends email, edits files, runs commands), not just one that answers. Give it only the access the task needs." },
  { term: "RAG (retrieval)", pillar: "ai-security", game: "poisoned-library", plain: "An assistant that searches your documents and answers from what it finds. The documents become part of the AI, for better or worse." },
  { term: "Data poisoning", pillar: "ai-security", game: "poisoned-library", plain: "Planting bad data where an AI learns or looks things up, so it gives the wrong answers later." },
  { term: "Least privilege", pillar: "security", game: "grant", plain: "Give each person or tool the least access that lets them do the job, and no more." },
  // Data security
  { term: "Phishing", pillar: "security", game: "phishing-inbox", plain: "An email or message pretending to be someone you trust, to get a password, a payment or a click." },
  { term: "Lookalike domain", pillar: "security", game: "phishing-inbox", plain: "An address that's one letter off the real one (brightIine for brightline), used to make a fake email look real." },
  { term: "Multi-factor authentication (MFA)", pillar: "security", game: "phishing-inbox", plain: "Signing in with something you know (a password) and something you have (a phone code). Nobody legitimate ever needs your code." },
  { term: "Anonymisation", pillar: "security", game: "anonymous", plain: "Changing data so people can't be identified, even by combining columns. Removing names alone is rarely enough." },
  { term: "Pseudonymisation", pillar: "security", game: "anonymous", plain: "Swapping names for codes. Still personal data, because whoever holds the key can reverse it." },
  { term: "Masking", pillar: "security", game: "grant", plain: "Showing part of a value (the last four digits of a card) so people can work with the data without seeing all of it." },
  // Governance
  { term: "Data owner", pillar: "governance", game: "who-owns-it", plain: "The senior person accountable for a dataset, who decides who may use it and how." },
  { term: "Data steward", pillar: "governance", game: "who-owns-it", plain: "The person who keeps a dataset right day to day: definitions, fixes, checks." },
  { term: "Data custodian", pillar: "governance", game: "who-owns-it", plain: "Usually IT: runs the systems the data lives in (backups, security), but doesn't decide who may see it." },
  { term: "Data catalogue", pillar: "governance", game: "catalogue-detective", plain: "A searchable list of the company's datasets: what each holds, who owns it and whether to trust it." },
  { term: "Business glossary", pillar: "governance", game: "definitions", plain: "Agreed meanings for business words ('active customer', 'revenue'), so two reports mean the same thing." },
  { term: "Retention period", pillar: "governance", game: "keep-or-delete", plain: "How long a kind of record is kept before it's deleted. Keeping data 'just in case' is a risk, not a saving." },
  // Strategy
  { term: "Data product", pillar: "strategy", game: "product-canvas", plain: "Something built once for others to use again and again: a dashboard, a dataset, a model, with users and an owner." },
  { term: "Quick win", pillar: "strategy", game: "value-effort", plain: "High value, low effort: do these first. Their opposite, low value and high effort, is a money pit." },
  { term: "Adoption", pillar: "strategy", game: "make-it-stick", plain: "Whether people actually use the new thing in their work. Launch isn't the finish line." },
  // Architecture
  { term: "Data warehouse", pillar: "architecture", game: "blueprint", plain: "A database built for analysis: cleaned, joined data from many systems, ready for reports." },
  { term: "Data lake", pillar: "architecture", game: "blueprint", plain: "Cheap storage for raw files of any kind. Useful, until nobody knows what's in it." },
  { term: "Batch", pillar: "architecture", game: "batch-or-stream", plain: "Processing data in chunks on a schedule (every night, every hour). Simpler and cheaper than streaming." },
  { term: "Streaming", pillar: "architecture", game: "batch-or-stream", plain: "Processing each event as it happens. Worth the cost only when someone acts within seconds or minutes." },
  // Modeling
  { term: "Grain", pillar: "modeling", game: "grain", plain: "What one row of a table means: one order, one order line, one customer per day. Get it wrong and totals double." },
  { term: "Fact table", pillar: "modeling", game: "star-schema", plain: "The table of events you count and add up: sales, visits, payments." },
  { term: "Dimension table", pillar: "modeling", game: "star-schema", plain: "The table describing things you filter and group by: customer, product, date." },
  { term: "Star schema", pillar: "modeling", game: "star-schema", plain: "A fact table in the middle with dimension tables around it. The usual shape for reporting." },
  { term: "Slowly changing dimension", pillar: "modeling", game: "history-keeper", plain: "A way to keep history when something changes (a customer moves city), so old sales stay with the old city." },
  { term: "Fan-out", pillar: "modeling", game: "joins", plain: "When a join matches one row to several, so sums count the same thing more than once." },
  // Engineering
  { term: "Pipeline", pillar: "engineering", game: "pipeline-order", plain: "The steps that move data from where it's made to where it's used: extract, clean, join, load." },
  { term: "Idempotent", pillar: "engineering", game: "pipeline", plain: "Safe to run twice: rerunning a load doesn't double the rows." },
  { term: "Schema change", pillar: "engineering", game: "schema-change", plain: "A column renamed, added or changed type in a source system. The usual cause of a broken report on Monday." },
  { term: "Lineage", pillar: "engineering", game: "lineage-trace", plain: "Where a number came from: which tables and steps it passed through. How you find what a broken source affects." },
  { term: "Orchestration", pillar: "engineering", game: "orchestrate", plain: "Running pipeline steps in the right order, retrying failures, and alerting someone when they stay failed." },
  // Quality
  { term: "Validation rule", pillar: "quality", game: "fix-the-rule", plain: "A check that flags bad data (blank, out of range, wrong format). Too loose lets bad rows in; too strict blocks good ones." },
  { term: "Duplicate", pillar: "quality", game: "bad-rows", plain: "The same real thing recorded twice, often with small differences in spelling." },
  { term: "Data profiling", pillar: "quality", game: "profile-it", plain: "Looking at a column's shape (blanks, ranges, common values) before trusting it." },
  { term: "Root cause", pillar: "quality", game: "root-cause", plain: "Where a data problem starts. Fixing it there stops it coming back; fixing the report doesn't." },
  // Analytics
  { term: "Correlation", pillar: "analytics", game: "correlation", plain: "How closely two numbers move together, from -1 to 1. Not proof that one causes the other." },
  { term: "Simpson's paradox", pillar: "analytics", game: "correlation", plain: "A trend that appears in every group but reverses when the groups are combined (or the other way round)." },
  { term: "Outlier", pillar: "analytics", game: "correlation", plain: "One value far from the rest. It can drag an average or a correlation a long way on its own." },
  { term: "A/B test", pillar: "analytics", game: "ab-test", plain: "Showing two versions to randomly split groups and comparing results. The split has to be random and the groups big enough." },
  { term: "Statistical significance", pillar: "analytics", game: "ab-test", plain: "How unlikely a difference is to be chance alone. Not the same as the difference being big or worth acting on." },
  { term: "NULL", pillar: "analytics", game: "write-the-query", plain: "'Unknown' in SQL. Comparisons with NULL are never true, so NOT IN and = can quietly drop rows." },
  { term: "LEFT JOIN", pillar: "analytics", game: "write-the-query", plain: "Keep every row from the first table, with blanks where the second has no match. How you find 'customers who never ordered'." },
  { term: "HAVING", pillar: "analytics", game: "write-the-query", plain: "Filters groups after GROUP BY (cities with more than two customers). WHERE filters rows before." },
  // Business
  { term: "KPI", pillar: "business", game: "kpi", plain: "Key performance indicator: one of the few numbers a team is judged on. Pick ones that drive good decisions." },
  { term: "Conversion rate", pillar: "business", game: "funnel", plain: "The share of people who take the next step (visit to sign-up, quote to order)." },
  { term: "Unit economics", pillar: "business", game: "unit-economics", plain: "Whether one customer or one order makes or loses money once every cost is counted." },
  { term: "Goodhart's law", pillar: "business", game: "target-gaming", plain: "When a number becomes a target, people improve the number rather than the thing it measured." },
  { term: "Seasonality", pillar: "business", game: "forecast-or-fantasy", plain: "A pattern that repeats every year (December peaks, a fasting-month dip). Compare with the same month last year." },
  // Visualisation
  { term: "Data-ink", pillar: "visualisation", game: "declutter", plain: "The part of a chart that shows data. Gridlines, 3D, shadows and logos are ink that doesn't." },
  { term: "Truncated axis", pillar: "visualisation", game: "charts", plain: "A bar chart's axis that doesn't start at zero, which makes small differences look huge." },
  { term: "Dual axis", pillar: "visualisation", game: "fix-chart", plain: "Two scales on one chart. Easy to make any two lines look related by choosing the scales." },
  // ML
  { term: "Target leakage", pillar: "ml", game: "feature-or-leak", plain: "A model input that's only known after the outcome (or caused by it). Brilliant in testing, useless in real use." },
  { term: "Proxy variable", pillar: "ml", game: "feature-or-leak", plain: "An input that stands in for something you shouldn't use, like a postcode standing in for ethnicity." },
  { term: "Threshold", pillar: "ml", game: "threshold", plain: "The score above which a model says 'yes'. Moving it trades false alarms for misses." },
  { term: "False positive", pillar: "ml", game: "cost-dial", plain: "The model says yes when the answer is no: a fraud alert on an honest payment." },
  { term: "False negative", pillar: "ml", game: "cost-dial", plain: "The model says no when the answer is yes: the fraud it missed." },
  { term: "Model drift", pillar: "ml", game: "drift-watch", plain: "A model getting worse because the world it predicts has changed since it was trained." },
  { term: "Overfitting", pillar: "ml", game: "model-check", plain: "A model that learned the training data's quirks rather than the pattern, so it does far worse on new data." },
];
