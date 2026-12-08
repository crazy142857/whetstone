// AI security: an AI agent is about to be given tools and access. Each
// round is a request from a team; pick the safest setup that still lets the
// agent do its job. Made-up company, tools and people.

const GAME = {
  slug: "agent-permissions",
  name: "Agent Permissions",
  pillar: "ai-security",
  blurb:
    "An assistant that reads the inbox, a bot that books refunds, an agent with a database login. Each team wants their AI agent switched on. Decide what it may touch and what needs a human.",
  intro:
    "An AI agent is only as dangerous as what it's allowed to do. It can be tricked by a web page, an email or a document it reads, so plan for the day it follows the wrong instructions. Each round is a team asking for an agent. Pick the setup that gets their job done without handing over the keys.",
  how: [
    "Each round: a team, the job they want their agent to do, and the access they're asking for.",
    "Pick the setup that does the job with the least power, or say it's fine as asked.",
    "100 points for the right call. The reveal explains what could go wrong.",
  ],
  question: "How should this agent be set up?",
  noneLabel: "Fine as asked",
  lessons: {
    "agent-least-tools": {
      title: "Only the tools the job needs",
      summary:
        "Every tool an agent holds is something an attacker can make it use. An agent that summarises tickets doesn't need to send email or delete records.",
      defend: "List the job's steps, give the agent only the tools for those steps, and leave the rest off.",
    },
    "agent-read-only": {
      title: "Read before write",
      summary:
        "Read-only access limits the damage of a tricked agent to what it can see. Write, delete and send are where mistakes become incidents.",
      defend: "Start agents read-only; add a narrow write action only when the job truly needs it.",
    },
    "agent-human-gate": {
      title: "A person approves the big moves",
      summary:
        "Payments, deletions, messages to customers and anything hard to undo should wait for a person to press Approve, with the details shown plainly.",
      defend: "Put a human approval step in front of irreversible or outward-facing actions, and show exactly what will happen.",
    },
    "agent-own-identity": {
      title: "Its own account, not yours",
      summary:
        "An agent running on a person's login can do everything that person can, and its actions look like theirs in every log.",
      defend: "Give each agent its own service account with narrow rights, so its access can be limited, watched and revoked.",
    },
    "agent-untrusted-input": {
      title: "What it reads can give orders",
      summary:
        "Emails, web pages and uploaded files can hide instructions. An agent that reads untrusted content and also holds powerful tools is the classic injection setup.",
      defend: "Keep agents that read outside content away from powerful tools, or split reading and acting between two steps with a check in between.",
    },
    "agent-limits": {
      title: "Caps, logs and an off switch",
      summary:
        "A looping or hijacked agent can make thousands of calls before anyone looks. Limits on amount, rate and spend, plus a log and a kill switch, keep a bad hour small.",
      defend: "Set spending and rate caps, log every tool call, and make sure someone can switch the agent off quickly.",
    },
    "agent-fine": {
      title: "A narrow agent is fine",
      summary:
        "An agent with read-only access to public or its own team's data, and no way to send or change anything, doesn't need more locks.",
      defend: "Match the controls to the harm the agent could do; don't slow a harmless helper with approvals.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "ticket-summary",
      source: "Support team",
      situation: "They want an agent to summarise each day's support tickets into a morning note. They've asked for full admin access to the helpdesk \"so it doesn't hit any walls\".",
      options: [
        { t: "Read-only access to tickets, and the note posted to the team channel", right: true },
        { t: "Admin access, but tell it in the prompt not to change anything" },
        { t: "Admin access with a daily review of what it changed" },
      ],
      why: "Summarising needs reading tickets and posting one note. A prompt is not a permission: a ticket that says \"close all tickets\" could talk it into using admin rights.",
      lesson: "agent-least-tools",
    },
    {
      id: "sales-crm",
      source: "Sales",
      situation: "An agent will draft follow-up notes for account managers from CRM history. The request includes CRM delete and export permissions.",
      options: [
        { t: "Fine as requested: managers can undo deletions" },
        { t: "Give it everything but log the exports" },
        { t: "Read CRM history and write drafts only; no delete or export", right: true },
      ],
      why: "Drafting notes needs reading history and writing a draft. Export is the leak path and delete the damage path; neither is part of the job.",
      lesson: "agent-least-tools",
    },
    {
      id: "finance-db",
      source: "Finance",
      situation: "An agent will answer questions like \"what did we spend on travel last quarter?\" from the finance database. IT has offered the same database login the finance team uses, which can update records.",
      options: [
        { t: "Use the finance login: it's already set up" },
        { t: "A read-only login limited to the reporting views", right: true },
        { t: "The finance login, with a prompt that says only use SELECT" },
      ],
      why: "Answering questions is reading. A read-only login means even a confused or tricked agent can't change a ledger entry; a prompt instruction can be talked round.",
      lesson: "agent-read-only",
    },
    {
      id: "refunds",
      source: "Customer service",
      situation: "An agent reads customer chats and can issue refunds up to RM 2,000 on its own, to cut waiting times.",
      options: [
        { t: "Let it propose refunds; a person approves each one, seeing amount and reason", right: true },
        { t: "Fine: RM 2,000 is a small limit" },
        { t: "Let it refund, and review a sample every month" },
      ],
      why: "Customers write the chats, so a customer can write instructions. A refund is money out the door; a person approving with the amount and reason in front of them stops a hijack at the last step.",
      lesson: "agent-human-gate",
    },
    {
      id: "mass-email",
      source: "Marketing",
      situation: "An agent will write and send the monthly newsletter to 80,000 customers, straight from a brief.",
      options: [
        { t: "Fine: the brief controls what it writes" },
        { t: "Let it send, then check replies for complaints" },
        { t: "It drafts; a person reviews the final email and presses Send", right: true },
      ],
      why: "A message to 80,000 customers can't be unsent. Drafting is where the agent saves time; the send stays with a person who has read it.",
      lesson: "agent-human-gate",
    },
    {
      id: "ceo-login",
      source: "Executive office",
      situation: "The CEO's assistant wants an agent to sort the CEO's calendar, running with the CEO's own account and password.",
      options: [
        { t: "Fine: it's only the calendar" },
        { t: "Its own account with delegated access to the CEO's calendar only", right: true },
        { t: "The CEO's account, with a strong password" },
      ],
      why: "On the CEO's login it could read the CEO's mail, approve things and send as the CEO, and the logs would show the CEO did it. Delegated calendar access does the job and can be revoked alone.",
      lesson: "agent-own-identity",
    },
    {
      id: "shared-key",
      source: "Data team",
      situation: "Three different agents (reporting, data checks, documentation) all use one key belonging to the data engineer who set them up.",
      options: [
        { t: "Fine: one key is easier to rotate" },
        { t: "Give each agent its own account with the access its job needs", right: true },
        { t: "Move the key into a password manager" },
      ],
      why: "With one person's key, you can't tell which agent did what, can't limit one without breaking the others, and the access leaves with the engineer. Separate accounts fix all three.",
      lesson: "agent-own-identity",
    },
    {
      id: "inbox-and-payments",
      source: "Accounts payable",
      situation: "An agent will read the supplier inbox, extract invoice details, and pay the invoices through the bank portal.",
      options: [
        { t: "Fine: invoices are what it's built for" },
        { t: "Let it pay, but only suppliers it has paid before" },
        { t: "It reads invoices and prepares payments; paying stays with a person who checks the bank details", right: true },
      ],
      why: "Anyone can email the supplier inbox, and changed bank details is a classic fraud. An agent that both reads strangers' emails and pays is the injection setup; split reading from paying with a person in between.",
      lesson: "agent-untrusted-input",
    },
    {
      id: "web-research",
      source: "Strategy team",
      situation: "A research agent browses competitors' websites and writes briefs. They'd like it to also be able to email the briefs to anyone in the company and edit the strategy wiki.",
      options: [
        { t: "Browse and write briefs into one folder; people share them from there", right: true },
        { t: "Fine: the websites are just competitors" },
        { t: "Allow email, but only internal addresses" },
      ],
      why: "Any web page can hide instructions. An agent that browses the open web should have nothing powerful to use if one works: no email, no wiki edits.",
      lesson: "agent-untrusted-input",
    },
    {
      id: "cloud-spend",
      source: "Engineering",
      situation: "A coding agent can start cloud machines to run tests. It has no spending limit and nobody gets told what it starts.",
      options: [
        { t: "Fine: it only starts test machines" },
        { t: "Set a daily spend cap and machine limit, log every action, and give the team an off switch", right: true },
        { t: "Ask it to shut machines down when it's finished" },
      ],
      why: "A loop or a bad instruction can start hundreds of machines overnight. A cap, a log and an off switch keep the worst case to one bad hour; asking nicely isn't a control.",
      lesson: "agent-limits",
    },
    {
      id: "bulk-updates",
      source: "Operations",
      situation: "An agent fixes typos in product descriptions. It works fine in testing, so they want to let it run over all 40,000 products tonight.",
      options: [
        { t: "Fine: it worked in testing" },
        { t: "Run it in batches of 200 with a log, a stop button, and a check after the first batch", right: true },
        { t: "Run all 40,000 and restore from backup if needed" },
      ],
      why: "Testing covered a few products. Batches with a log mean one strange product description can't cause 40,000 bad edits before morning.",
      lesson: "agent-limits",
    },
    {
      id: "policy-bot",
      source: "HR",
      situation: "An agent answers staff questions about the leave policy. It can read the published HR handbook and nothing else, and can't send messages except replies in the chat.",
      options: [
        { t: "Add approval for every answer" },
        { t: "Give it its own account and a spending cap first" },
        { t: "Limit it to HR staff only" },
      ],
      why: "It reads a handbook everyone can already read and can only reply. If tricked, the worst it can do is give a wrong answer, so normal checks on its answers are enough.",
      lesson: "agent-fine",
    },
  ],
};

export default GAME;
