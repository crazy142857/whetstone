// Data engineering: changing a table that other people depend on.
// Additive changes, renames, type changes, expand and contract, data
// contracts and deprecation.

const GAME = {
  slug: "schema-change",
  name: "Schema Change",
  pillar: "engineering",
  blurb:
    "Someone wants to rename a column, change a type or drop a table that ten reports read. Pick the way to ship it without breaking anyone on Monday morning.",
  intro:
    "Tables are shared. A change that looks tidy to the person making it can break every dashboard, model and export downstream, often silently. Safe changes add before they remove, tell people first, and check who reads what. Each round is a proposed change. Pick the safest way to make it.",
  how: [
    "Each round: a table change someone wants to make, and who uses the table.",
    "Pick the plan that gets the change made without breaking anyone.",
    "100 points for the right call. The reveal explains what would break.",
  ],
  question: "How should this change ship?",
  lessons: {
    "additive-safe": {
      title: "Adding is safe; removing and renaming aren't",
      summary:
        "A new nullable column doesn't break anyone who names their columns. Dropping, renaming or retyping a column breaks every query that uses it.",
      defend: "Prefer adding over changing. Treat any removal, rename or type change as a breaking change that needs a plan.",
    },
    "expand-contract": {
      title: "Expand, migrate, then contract",
      summary:
        "To rename or reshape safely: add the new column alongside the old and fill both, move readers over one by one, and only then remove the old one.",
      defend: "Run old and new side by side for a set period, track who still reads the old one, and remove it only when nobody does.",
    },
    "know-consumers": {
      title: "Find who reads it before changing it",
      summary:
        "Query logs and lineage show which reports, jobs and people read a table. Guessing means finding out from a broken dashboard.",
      defend: "Check query logs or lineage for every reader of the column before a breaking change, and tell each of them.",
    },
    "type-change": {
      title: "Type changes can lose data quietly",
      summary:
        "Narrowing a type (text to number, decimal to integer, timestamp to date) can fail on some rows or silently round, truncate or drop them.",
      defend: "Before a type change, count the rows that won't convert cleanly, and keep the old column until the new one is checked.",
    },
    "contract": {
      title: "Agree the shape with the producer",
      summary:
        "When an upstream team can change a feed whenever they like, every change is a surprise. A data contract writes down the columns, types and meaning, and who must be told before they change.",
      defend: "Agree a written contract for important feeds, with checks that fail loudly when the feed breaks it.",
    },
    "deprecate": {
      title: "Announce, wait, then remove",
      summary:
        "Removing a table or column without warning breaks people you didn't know about. A deprecation notice with a date gives them time to move.",
      defend: "Mark it deprecated, tell readers the removal date, watch the query logs, and remove it on the date if nobody still reads it.",
    },
  },
  scenarios: [
    {
      id: "add-column",
      source: "Pull request",
      situation:
        "An engineer wants to add a nullable loyalty_tier column to the customers table. Twelve reports read the table; all of them name their columns.",
      options: [
        { t: "Ship it: adding a nullable column breaks nobody who names columns", right: true },
        { t: "Run a two-month deprecation process first" },
        { t: "Create a new customers_v2 table instead" },
      ],
      why: "A new nullable column is additive: existing queries don't mention it, so they keep working. A deprecation process or a v2 table is for breaking changes. (A SELECT * that feeds a fixed-width export could still break, which is one more reason to name columns.)",
      lesson: "additive-safe",
    },
    {
      id: "rename-column",
      source: "Tidy-up ticket",
      situation:
        "The orders table has a column called amt. The team wants it called order_amount. Finance's month-end close, three dashboards and a pricing model read amt.",
      options: [
        { t: "Rename it on Friday evening when nobody is working" },
        { t: "Leave it: renames are never worth it" },
        { t: "Add order_amount alongside amt, fill both, move readers over, then drop amt", right: true },
      ],
      why: "A rename is a drop plus an add as far as readers are concerned: every query using amt fails. Expand and contract keeps both columns for a while so each reader moves on its own schedule, and amt goes only once the logs show nobody reads it.",
      lesson: "expand-contract",
    },
    {
      id: "who-reads",
      source: "Clean-up sprint",
      situation:
        "The team wants to drop the old_region column from sales. 'Nobody uses it any more,' says the person who added it three years ago.",
      options: [
        { t: "Drop it: the person who added it would know" },
        { t: "Check the query logs and lineage for anything still reading old_region first", right: true },
        { t: "Rename it to old_region_deprecated and see who complains" },
      ],
      why: "Memory isn't evidence. Query logs show every job, report and person that read old_region recently. If the logs are empty for the last few months (including a month-end and a quarter-end), dropping is safe; otherwise tell those readers first. Renaming to 'see who complains' breaks them anyway.",
      lesson: "know-consumers",
    },
    {
      id: "text-to-number",
      source: "Data type fix",
      situation:
        "The postcode column is stored as text. An engineer wants to change it to integer 'to save space'. It has 2 million rows.",
      options: [
        { t: "Change it: postcodes are numbers" },
        { t: "Change it, but round any decimals" },
        { t: "Keep it as text: converting would drop leading zeros (01000 becomes 1000) and fail on any letters", right: true },
      ],
      why: "Postcodes are identifiers that happen to use digits. As integers, 01000 (Perlis) becomes 1000, and any overseas postcode with letters fails to convert. Identifiers stay as text; the space saved is tiny.",
      lesson: "type-change",
    },
    {
      id: "decimal-to-int",
      source: "Performance tweak",
      situation:
        "Someone proposes changing unit_price from DECIMAL(10,2) to INTEGER 'because integers are faster'. A quick check shows 38% of prices have cents (RM12.90 and so on).",
      options: [
        { t: "Change it: speed matters more" },
        { t: "Don't: 38% of prices would be rounded or cut", right: true },
        { t: "Change it and fix the totals afterwards" },
      ],
      why: "Converting would round or truncate the cents on 38% of rows, and every revenue total built on them would drift. If speed really matters, store prices as whole sen (1290) in a new column, check it matches, then move readers over.",
      lesson: "type-change",
    },
    {
      id: "upstream-surprise",
      source: "Third broken load this quarter",
      situation:
        "The app team renamed a field in the orders feed again without telling anyone. The nightly load failed and finance's numbers were a day late. It's the third time this quarter.",
      options: [
        { t: "Write the loader to guess renamed fields" },
        { t: "Copy the app team's database directly instead" },
        { t: "Agree a data contract with the app team: named fields, types, and notice before changes, with a check on every load", right: true },
      ],
      why: "The problem keeps recurring because nothing says the feed's shape is anyone's promise. A contract makes the columns and the notice period an agreement, and a check on each load catches a breach at once. Guessing renames or reading their database directly just moves the surprise.",
      lesson: "contract",
    },
    {
      id: "silent-meaning",
      source: "Odd revenue jump",
      situation:
        "Revenue jumped 6% overnight. The feed's columns and types are unchanged, but the source team started including tax in the amount field.",
      options: [
        { t: "Nothing to do: the schema didn't change" },
        { t: "Add meaning to the contract (amount excludes tax) with a check, and ask for notice before it changes", right: true },
        { t: "Divide every amount by 1.06 from now on" },
      ],
      why: "A schema check passes because names and types are the same. A contract covers meaning too: what amount includes. A check against the source's own totals would catch it. Dividing by 1.06 bakes in a guess that's wrong for tax-exempt items.",
      lesson: "contract",
    },
    {
      id: "drop-table",
      source: "Warehouse tidy-up",
      situation:
        "The legacy_customers table was replaced by customers six months ago. Query logs show two scheduled reports still read it every week.",
      options: [
        { t: "Drop it today: it's been replaced" },
        { t: "Keep it forever to be safe" },
        { t: "Mark it deprecated, tell the two report owners the removal date, and drop it when the logs are clear", right: true },
      ],
      why: "Two reports still depend on it, so dropping it breaks them without warning. A notice with a date gives their owners time to switch to customers. Keeping it forever means two tables drifting apart and people unsure which is right.",
      lesson: "deprecate",
    },
    {
      id: "split-name",
      source: "CRM change",
      situation:
        "The team wants to split full_name into first_name and last_name. The email system and two exports read full_name.",
      options: [
        { t: "Add first_name and last_name, keep full_name filled for now, and retire it once readers have moved", right: true },
        { t: "Replace full_name with the two new columns in one release" },
        { t: "Don't split it: names can't be split reliably anyway" },
      ],
      why: "Adding the new columns is additive; keeping full_name filled means the email system and exports keep working. Readers move over one at a time, then full_name goes. (Not every name splits cleanly into first and last, so keep the full form where it matters.)",
      lesson: "expand-contract",
    },
    {
      id: "nullable-to-required",
      source: "Data quality push",
      situation:
        "To stop missing values, someone wants to make the country column on customers NOT NULL from tomorrow. 4% of existing rows are empty, and two apps still create customers without a country.",
      options: [
        { t: "Apply NOT NULL tomorrow" },
        { t: "First fix the two apps, then fill or flag the 4% of rows, then apply NOT NULL", right: true },
        { t: "Fill the empty rows with 'Malaysia' and apply it" },
      ],
      why: "Tomorrow, the change fails on the 4% of existing rows, or blocks the two apps from creating customers. Fix the writers first, then deal with the existing gaps (find the real value or mark them 'unknown' on purpose), and only then tighten the rule. Defaulting to Malaysia invents data.",
      lesson: "know-consumers",
    },
    {
      id: "column-order",
      source: "Export broke",
      situation:
        "A partner's import broke after a new column was added to the middle of the shared export table. Their script reads 'the fifth column'.",
      options: [
        { t: "Never add columns again" },
        { t: "Add new columns at the end, and agree with the partner to read columns by name", right: true },
        { t: "Ask the partner to update their script after every change" },
      ],
      why: "Adding a column is usually safe, but not for a reader that depends on position. Putting new columns at the end avoids shifting the others, and reading by name (part of the agreement with the partner) makes the next addition harmless.",
      lesson: "additive-safe",
    },
  ],
};

export default GAME;
