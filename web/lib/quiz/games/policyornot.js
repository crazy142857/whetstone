// Data governance: where a rule belongs. Each round is one rule someone
// wants written down; the player decides whether it's policy, a standard,
// a procedure or a guideline. The options are always the same four, in the
// same order, so the right answer moves with the rule. Made-up company.

const DOCS = ["Policy: what we must do and why", "Standard: a specific, checkable requirement", "Procedure: the steps to follow", "Guideline: good advice, not mandatory"];
const opts = (right) => DOCS.map((t, i) => (i === right ? { t, right: true } : { t }));

const GAME = {
  slug: "policy-or-not",
  name: "Policy or Not?",
  pillar: "governance",
  blurb:
    "\"Encrypt laptops with AES-256.\" \"Protect customer data.\" \"Click Share, then Restricted.\" A policy, a standard, a procedure or just good advice? Put each rule where it can be kept up to date.",
  intro:
    "Governance documents fail in two ways: a policy so detailed it's out of date by the time it's signed, or a guideline nobody has to follow called a rule. Most companies split rules into four kinds. A policy says what must happen and why, and is signed off by leadership. A standard sets specific, checkable requirements. A procedure gives the steps. A guideline is advice. Each round is one rule: decide where it belongs.",
  how: [
    "Each round: one rule someone wants written down.",
    "Pick the document it belongs in: policy, standard, procedure or guideline.",
    "100 points for the right call. The reveal says why.",
  ],
  question: "Where does this rule belong?",
  lessons: {
    "pn-policy": {
      title: "A policy says what and why, not how",
      summary:
        "A policy states the commitment (\"customer data is only used for the purpose it was collected for\"), who owns it and why it matters. It's approved by leadership and changes rarely, so it shouldn't name tools, versions or numbers that change.",
      defend: "Keep policies short and stable; push the specifics down into standards.",
    },
    "pn-standard": {
      title: "A standard is specific and checkable",
      summary:
        "A standard turns a policy into requirements you can test: a password length, an encryption method, how long backups are kept. It's mandatory, and someone can check whether it's met.",
      defend: "If you can audit it with a yes or no, and it may change as technology does, it's a standard.",
    },
    "pn-procedure": {
      title: "A procedure is the steps",
      summary:
        "Click this, then that; who to call first in an incident; how to request access. Procedures change whenever a tool's screens do, so they live with the team that runs them, not in the policy.",
      defend: "Write steps as a procedure owned by the team that does the work, and link it from the standard.",
    },
    "pn-guideline": {
      title: "A guideline is advice",
      summary:
        "Good practice that people should usually follow but can skip for a good reason: naming files with dates, preferring charts over tables for trends. Calling advice a rule teaches people that rules are optional.",
      defend: "If breaking it is a judgement call, not a violation, write it as a guideline.",
    },
    "pn-too-specific": {
      title: "Detail in a policy goes stale",
      summary:
        "A policy that names a product, a version or a number needs leadership sign-off every time that detail changes, so it's either always out of date or never followed. The detail belongs in a standard that can be updated quickly.",
      defend: "When a rule names a tool, a version or a number, move it to a standard.",
    },
  },
  scenarios: [
    { id: "purpose", source: "Data protection draft", situation: "\"We collect customer data only for purposes we've told customers about, and don't use it for anything else without their consent.\"", options: opts(0), why: "It's a commitment and a reason, true whatever tools the company uses. That's policy: short, stable and signed off by leadership.", lesson: "pn-policy" },
    { id: "aes", source: "Security draft", situation: "\"All laptops must use full-disk encryption (AES-256, via the company's device management tool).\"", options: opts(1), why: "Specific, mandatory and checkable: either a laptop is encrypted that way or it isn't. The method may change in a few years, which is why it belongs in a standard, not the policy.", lesson: "pn-standard" },
    { id: "share-steps", source: "Help-desk request", situation: "\"To share a file with a supplier: open it, click Share, choose Specific people, add their email, set it to expire in 30 days.\"", options: opts(2), why: "These are the steps, and they'll change the next time the drive's screens do. A procedure, kept by the IT team and linked from the sharing standard.", lesson: "pn-procedure" },
    { id: "file-names", source: "Team wiki", situation: "\"Start report file names with the date, like 2027-01-31, so they sort in order.\"", options: opts(3), why: "Good advice, but nobody breaks a rule by naming a file differently. Write it as a guideline.", lesson: "pn-guideline" },
    { id: "policy-tool", source: "Data protection draft", situation: "\"Customer data may only be stored in BigVault 7.2 in the Singapore region.\" The rest of the document is about principles.", options: opts(1), why: "Naming a product, a version and a region in the policy means a leadership sign-off every upgrade. The principle (approved storage only, in approved regions) stays in the policy; the list goes in a storage standard.", lesson: "pn-too-specific" },
    { id: "retention-years", source: "Records draft", situation: "\"Invoices are kept for 7 years, then deleted. Job applicants' CVs are deleted 6 months after the role is filled.\"", options: opts(1), why: "Specific periods for specific records, mandatory and checkable: a retention standard (often called a schedule), under a policy that says data is kept only as long as needed.", lesson: "pn-standard" },
    { id: "breach-report", source: "Incident draft", situation: "\"Anyone who suspects a data breach must report it straight away, because the law gives the company a short time to tell the regulator.\"", options: opts(0), why: "What must happen (report it) and why (the legal clock), for everyone, whatever the tools. Policy. Who to call and how goes in the incident procedure.", lesson: "pn-policy" },
    { id: "incident-steps", source: "Incident draft", situation: "\"1. Message the #incident channel. 2. Call the on-call engineer. 3. Don't delete anything. 4. Fill in the incident form within an hour.\"", options: opts(2), why: "Numbered steps with names of channels and forms: a procedure. It will change with the team and tools, so it can't be stuck in the policy.", lesson: "pn-procedure" },
    { id: "charts", source: "Analytics team wiki", situation: "\"Prefer a line chart to a table when showing a trend over time.\"", options: opts(3), why: "Usually right, sometimes not (a table is better when exact values matter). Advice with room for judgement is a guideline.", lesson: "pn-guideline" },
    { id: "password-14", source: "Security draft", situation: "\"Passwords must be at least 14 characters, and multi-factor sign-in is required for every system that holds customer data.\"", options: opts(1), why: "Numbers and checkable requirements: a standard. The policy just says access to data must be protected and verified.", lesson: "pn-standard" },
    { id: "policy-steps", source: "Access policy draft", situation: "The access policy has a section: \"Go to the portal, click Request, choose the dataset, pick your manager, press Submit.\"", options: opts(2), why: "Click-by-click steps in a policy are out of date at the portal's next redesign, and the policy then needs leadership approval to fix a screenshot. Move them to a procedure.", lesson: "pn-too-specific" },
    { id: "ownership", source: "Governance draft", situation: "\"Every important dataset has a named owner, who decides who may use it and is answerable for its quality.\"", options: opts(0), why: "A lasting principle about accountability, not tied to any tool. Policy. The list of datasets and their owners lives in the data catalogue.", lesson: "pn-policy" },
    { id: "be-careful", source: "Team wiki", situation: "\"Think before you paste data into AI tools: remove names if you can.\"", options: opts(3), why: "Worded as advice (\"think\", \"if you can\"), it can't be enforced. If the company means it as a rule, it needs a policy line and a standard saying which tools are approved for which data. As written, it's a guideline.", lesson: "pn-guideline" },
  ],
};

export default GAME;
