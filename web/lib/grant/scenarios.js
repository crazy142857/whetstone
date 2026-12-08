// Grant It: someone needs data for a job. For each dataset, choose what
// they get: nothing, a masked or summarised version, or the full data (and,
// where it matters, the right to change it). Each item lists the levels
// that fit the job (`right`), and why. Scored per item. Made-up names.

export const LEVELS = ["None", "Masked", "Read", "Edit"];

export const GRANT_LESSONS = {
  "grant-need": {
    game: "grant",
    title: "Only what the job needs",
    summary:
      "Every extra dataset someone can open is one more thing that can leak through their laptop, their mistakes or their stolen password. Access should follow the task, not the person's seniority.",
    defend: "For each dataset, ask: does this task fail without it? If not, the answer is None.",
  },
  "grant-mask": {
    game: "grant",
    title: "Mask what identifies people",
    summary:
      "Most analysis needs patterns, not names, phone numbers or IC numbers. A masked view (ids replaced, contact details removed) answers the same questions with far less risk.",
    defend: "Give analysts masked customer and staff data by default; unmask only for a task that has to contact or identify someone.",
  },
  "grant-read": {
    game: "grant",
    title: "Reading isn't editing",
    summary:
      "Someone who has to look at records rarely needs to change them. Edit rights let a mistake or a compromised account alter the source of truth.",
    defend: "Give read-only access unless the job is to maintain that data, and then only to the records they own.",
  },
  "grant-enough": {
    game: "grant",
    title: "Too little access is a problem too",
    summary:
      "Withholding data the job really needs pushes people to workarounds: exports to personal drives, shared passwords, screenshots in chat. That's less safe than the right access.",
    defend: "When a task genuinely needs full data, grant it properly, logged and time-limited, rather than forcing a workaround.",
  },
};

export const SCENARIOS = [
  {
    id: "churn-analyst",
    who: "Hafiz, data analyst",
    task: "Build a churn model on last year's customers: who left and what predicted it.",
    items: [
      { name: "Customer transactions", start: 3, right: [2], why: "He needs every purchase to find patterns, but only to read: Edit would let a slip change the sales records.", lesson: "grant-read" },
      { name: "Customer names, phones and emails", start: 2, right: [0, 1], why: "A churn model doesn't need to know who anyone is. None, or a masked id to join on, is enough.", lesson: "grant-mask" },
      { name: "Staff salaries", start: 2, right: [0], why: "Nothing in a churn model uses salaries.", lesson: "grant-need" },
      { name: "Support tickets (text)", start: 0, right: [1, 2], why: "Complaints are strong churn signals, so he needs them. Masked (names and numbers removed from the text) is best; Read is acceptable if masking isn't available.", lesson: "grant-enough" },
    ],
    lesson: "grant-mask",
  },
  {
    id: "callcentre-temp",
    who: "Mei, temporary call-centre agent (3 months)",
    task: "Answer customers' calls about their own orders and update delivery addresses when asked.",
    items: [
      { name: "Orders (status, items, delivery address)", start: 2, right: [3], why: "Updating addresses is the job, so she needs Edit on orders. Only Read would push her to ask a colleague with their password.", lesson: "grant-enough" },
      { name: "Customer contact details", start: 3, right: [2], why: "She needs to confirm who's calling, so Read. Changing phone numbers and emails is a classic route to account takeover; leave that to a verified process.", lesson: "grant-read" },
      { name: "Full card numbers", start: 2, right: [0], why: "Agents never need full card numbers. Showing the last four digits is a separate, masked field at most.", lesson: "grant-need" },
      { name: "Monthly sales dashboard", start: 2, right: [0], why: "Company-wide sales figures have nothing to do with answering a caller's question.", lesson: "grant-need" },
    ],
    lesson: "grant-enough",
  },
  {
    id: "marketing-agency",
    who: "An outside marketing agency",
    task: "Plan next quarter's campaign: which regions and age groups buy which products.",
    items: [
      { name: "Sales by region, age band and product (summarised)", start: 0, right: [2], why: "This is exactly what the task needs, and a summary carries no personal data.", lesson: "grant-enough" },
      { name: "Customer-level purchase history", start: 2, right: [0, 1], why: "Summaries answer the question. If they insist on row-level data, it has to be masked, with no way back to a person.", lesson: "grant-mask" },
      { name: "Customer email list", start: 2, right: [0], why: "Planning doesn't need emails. Sending a campaign later should go through your own email tool, not a list handed over.", lesson: "grant-need" },
      { name: "Product price and margin table", start: 3, right: [0], why: "Margins are commercially sensitive and not needed to see who buys what.", lesson: "grant-need" },
    ],
    lesson: "grant-need",
  },
  {
    id: "payroll-officer",
    who: "Siti, payroll officer",
    task: "Run monthly payroll and fix pay errors staff report.",
    items: [
      { name: "Staff salaries and bank accounts", start: 2, right: [3], why: "Correcting pay is her job, so Edit, with every change logged.", lesson: "grant-enough" },
      { name: "Staff medical claims (diagnoses)", start: 2, right: [0, 1], why: "Payroll needs claim amounts, not diagnoses. None, or a masked view with only amounts, is enough.", lesson: "grant-mask" },
      { name: "Customer orders", start: 2, right: [0], why: "Nothing in payroll touches customers.", lesson: "grant-need" },
      { name: "Leave records", start: 3, right: [2], why: "Unpaid leave changes pay, so she reads it. HR, not payroll, maintains it.", lesson: "grant-read" },
    ],
    lesson: "grant-read",
  },
  {
    id: "intern-dashboard",
    who: "Arif, summer intern",
    task: "Tidy up the layout of the weekly operations dashboard.",
    items: [
      { name: "The dashboard's design file", start: 2, right: [3], why: "Changing the layout is the task: he needs to edit the dashboard itself.", lesson: "grant-enough" },
      { name: "Operations data behind it", start: 3, right: [1, 2], why: "He needs to see real-looking numbers to judge the layout, not to change them. A masked or sample copy is ideal.", lesson: "grant-read" },
      { name: "Customer names and addresses", start: 2, right: [0], why: "Layout work doesn't need anyone's identity.", lesson: "grant-mask" },
      { name: "Production database admin", start: 3, right: [0], why: "Admin on production for a layout task is how intern projects become incidents.", lesson: "grant-need" },
    ],
    lesson: "grant-need",
  },
  {
    id: "auditor",
    who: "External auditor, for two weeks",
    task: "Check that last year's revenue and refunds in the accounts are correct.",
    items: [
      { name: "General ledger", start: 3, right: [2], why: "Auditors read; they must never change what they're auditing.", lesson: "grant-read" },
      { name: "Order and refund records", start: 0, right: [2], why: "Testing revenue means tracing sample orders and refunds back to source records. Without them, the audit can't be done.", lesson: "grant-enough" },
      { name: "Customer phone numbers", start: 2, right: [0, 1], why: "They test amounts and dates, not contact details.", lesson: "grant-mask" },
      { name: "Product roadmap", start: 2, right: [0], why: "Future plans aren't part of checking last year's figures.", lesson: "grant-need" },
    ],
    lesson: "grant-read",
  },
  {
    id: "ai-assistant",
    who: "A new AI assistant for the sales team",
    task: "Answer salespeople's questions about product specs and stock levels.",
    items: [
      { name: "Product catalogue and specs", start: 0, right: [2], why: "This is what it's there to answer.", lesson: "grant-enough" },
      { name: "Stock levels", start: 3, right: [2], why: "It reports stock, it doesn't change it. An assistant with Edit could be talked into 'fixing' numbers.", lesson: "grant-read" },
      { name: "Customer contracts and discounts", start: 2, right: [0], why: "Specs and stock don't need contract terms, and anything the assistant can read, a cleverly worded question can pull out.", lesson: "grant-need" },
      { name: "HR files", start: 2, right: [0], why: "No reason at all for a sales assistant to read HR files.", lesson: "grant-need" },
    ],
    lesson: "grant-need",
  },
  {
    id: "fraud-investigator",
    who: "Kumar, fraud investigator",
    task: "Investigate a flagged account: confirm who the customer is and what they bought.",
    items: [
      { name: "The flagged customer's identity and contact details", start: 1, right: [2], why: "Identifying and contacting the customer is the task, so masked data isn't enough here.", lesson: "grant-enough" },
      { name: "That customer's orders and payments", start: 1, right: [2], why: "He needs the real records to trace the fraud, read-only.", lesson: "grant-enough" },
      { name: "All other customers' identities", start: 2, right: [0, 1], why: "One investigation doesn't need everyone's details.", lesson: "grant-mask" },
      { name: "Payments table", start: 3, right: [0, 2], why: "Reversing payments goes through finance's approval, not the investigator's own edit rights.", lesson: "grant-read" },
    ],
    lesson: "grant-enough",
  },
];
