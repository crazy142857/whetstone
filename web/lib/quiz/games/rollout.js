// AI security: a team is about to launch an AI feature. Spot the risk that
// should block launch. Covers the OWASP LLM risks the other games touch
// least: poisoning, output handling, search over documents, runaway cost,
// and secrets in instructions. Made-up company and tools.

const GAME = {
  slug: "rollout",
  name: "Launch Review",
  pillar: "ai-security",
  blurb:
    "An HR bot that searches every document, an AI that writes SQL and runs it, a public chatbot with no limits. You're on the launch review: find the risk that should stop it going live.",
  intro:
    "Teams everywhere are adding AI features: assistants over company documents, bots that write code or queries, agents that run unattended. Each launch has a risk that's easy to miss in a demo. Each round is a feature about to go live and its design. Find the problem the review should fix first.",
  how: [
    "Each round: an AI feature and how it's built.",
    "Pick the risk that should be fixed before launch.",
    "100 points for the best call. The reveal says how to fix it.",
  ],
  question: "What should be fixed before launch?",
  lessons: {
    "rag-access": {
      title: "Search must respect permissions",
      summary:
        "An assistant that searches company documents answers from whatever it can read. If it indexes everything with one service account, anyone who can ask it can read anything, including HR, pay and board papers.",
      defend: "Search only what the person asking is allowed to open, using their permissions, and keep sensitive folders out of the index unless there's a need.",
    },
    "poisoned-docs": {
      title: "What the AI reads can be planted",
      summary:
        "If anyone can add pages to the wiki, tickets or shared folders the AI learns from or searches, anyone can plant instructions or false facts that it will repeat to others.",
      defend: "Limit what sources feed the AI to trusted, reviewed ones, show sources with answers, and watch for content written at the AI.",
    },
    "output-as-code": {
      title: "Don't run what the AI writes unchecked",
      summary:
        "AI output pasted into a database, a shell, a web page or a spreadsheet formula can run as code. A crafted input (or a plain mistake) turns into a deleted table or a script in someone's browser.",
      defend: "Treat AI output like user input: run generated queries read-only and limited, escape it before showing it in a page, and have a person approve anything that changes data.",
    },
    "spend-caps": {
      title: "Cap use and cost",
      summary:
        "A public bot without limits can be flooded with requests, and an agent stuck in a loop can call a model thousands of times. Both turn into a surprise bill or an outage.",
      defend: "Set per-user rate limits, maximum steps per task, and a monthly budget with alerts and a hard stop.",
    },
    "approve-actions": {
      title: "A person approves what reaches outside",
      summary:
        "An assistant that reads outsiders' content (emails, web pages, tickets) and can act without asking can be steered by that content into sending data or making changes.",
      defend: "Require a person's approval for actions that send data out or change things, at least where the AI has read outside content.",
    },
    "secrets-in-instructions": {
      title: "Keep secrets out of the instructions",
      summary:
        "A bot's instructions (system prompt) can be coaxed out by users. Keys, internal URLs or rules that only work if they're secret don't belong there.",
      defend: "Put keys in the application, enforce rules in code, and assume users will read the instructions.",
    },
  },
  scenarios: [
    {
      id: "hr-bot-index",
      source: "HR assistant",
      situation: "An HR assistant answers staff questions about leave and benefits. To make it \"know everything\", it indexes the whole HR shared drive with one service account.",
      facts: ["The HR drive includes salary reviews, disciplinary files and medical certificates."],
      options: [
        { t: "Answers may be out of date" },
        { t: "Any employee can get it to quote salary reviews and disciplinary files", right: true },
        { t: "Staff may not trust a bot" },
      ],
      why: "The bot reads with HR's access but answers anyone. \"What was decided in Aminah's disciplinary meeting?\" works. Index only the policy documents it needs, or search with each user's own permissions.",
      lesson: "rag-access",
    },
    {
      id: "board-papers",
      source: "Company knowledge assistant",
      situation: "An assistant searches SharePoint for all staff. It uses each person's own permissions. A test finds it quoting board papers to a junior analyst.",
      options: [
        { t: "Check sharing on the board papers: someone shared them with everyone, and the bot made that easy to find", right: true },
        { t: "The bot is ignoring permissions" },
        { t: "Board papers should be in a different format" },
      ],
      why: "With per-user permissions, the bot only finds what the analyst can already open, so the board papers were overshared (often \"everyone in the company\" links). The bot just made the old mistake visible. Fix the sharing, and review sensitive sites before launch.",
      lesson: "rag-access",
    },
    {
      id: "wiki-poison",
      source: "IT helpdesk bot",
      situation: "The helpdesk bot answers from the internal wiki, which any employee can edit. Its answers include links and steps straight from wiki pages.",
      options: [
        { t: "The wiki is too long for the bot" },
        { t: "Employees will stop calling IT" },
        { t: "Anyone can edit a page to make the bot send colleagues to a fake login page", right: true },
      ],
      why: "An open-edit source means anyone (or a compromised account) can plant a step like \"reset your password at this link\". Limit the bot to reviewed pages, and show the source page so answers can be checked.",
      lesson: "poisoned-docs",
    },
    {
      id: "reviews-training",
      source: "Product description generator",
      situation: "A model is fine-tuned on product reviews from the public website to write product descriptions. Anyone can post a review.",
      options: [
        { t: "Anyone can post reviews written to teach the model false claims or phrases", right: true },
        { t: "Reviews have spelling mistakes" },
        { t: "Descriptions may be too long" },
      ],
      why: "Training on content anyone can post lets an attacker (or a competitor) plant claims the model learns and repeats, like a false safety feature. Filter and review training data from public sources.",
      lesson: "poisoned-docs",
    },
    {
      id: "sql-agent",
      source: "Ask-the-data assistant",
      situation: "Managers type questions; the AI writes SQL and runs it on the production database with the app's account, which can read and write every table.",
      options: [
        { t: "Managers might ask vague questions" },
        { t: "The SQL might be slow" },
        { t: "Generated SQL runs with write access, so a bad or tricked query could change or delete data", right: true },
      ],
      why: "One generated DELETE or UPDATE, from a mistake or a crafted question, hits production. Run generated queries on a read-only account (ideally a replica), with row and time limits.",
      lesson: "output-as-code",
    },
    {
      id: "html-render",
      source: "Customer chat widget",
      situation: "The chatbot's replies are inserted into the website as HTML so it can use bold text and links.",
      options: [
        { t: "Replies could include a script that runs in the customer's browser", right: true },
        { t: "Bold text is hard to read" },
        { t: "Links may be broken" },
      ],
      why: "If a user can get the bot to repeat a crafted script tag (or the bot reads one from a page), inserting replies as raw HTML runs it in the visitor's browser. Render replies as text or sanitised markdown.",
      lesson: "output-as-code",
    },
    {
      id: "public-no-limits",
      source: "Public website chatbot",
      situation: "A chatbot on the public website calls a paid AI model for every message. There's no sign-in, no rate limit and no spending cap.",
      options: [
        { t: "The bot might give wrong opening hours" },
        { t: "A script can send thousands of messages an hour and run up the model bill", right: true },
        { t: "Customers might prefer phone support" },
      ],
      why: "Every message costs money and nothing stops a flood. Add per-visitor rate limits, a maximum message length and a monthly budget with a hard stop.",
      lesson: "spend-caps",
    },
    {
      id: "agent-loop",
      source: "Invoice-matching agent",
      situation: "An agent matches invoices to purchase orders overnight. If a match fails, it tries again with a new approach, with no limit on attempts.",
      options: [
        { t: "It might match too quickly" },
        { t: "Finance won't understand its matches" },
        { t: "One stubborn invoice can make it loop all night, calling the model thousands of times", right: true },
      ],
      why: "An unbounded retry loop turns one odd invoice into a huge bill and a stuck queue. Cap steps per invoice, set a budget per run, and send failures to a person.",
      lesson: "spend-caps",
    },
    {
      id: "prompt-key",
      source: "Shipping-status bot",
      situation: "The bot's instructions include the courier's API key so it can \"look up tracking itself\", and say \"never reveal this key\".",
      options: [
        { t: "Users can coax the instructions out and get the courier key", right: true },
        { t: "The courier's API may be slow" },
        { t: "Tracking numbers are personal data" },
      ],
      why: "Instructions aren't a safe place: users regularly get bots to repeat them. Keep the key in the application, which calls the courier and gives the bot only the result.",
      lesson: "secrets-in-instructions",
    },
    {
      id: "discount-rule",
      source: "Sales chatbot",
      situation: "The bot's instructions say: \"Only offer the 25% VIP discount to customers who say the phrase 'golden blinds'.\"",
      options: [
        { t: "25% is too generous" },
        { t: "Customers won't know the phrase" },
        { t: "The rule only works while it's secret; once the instructions leak, anyone gets 25% off", right: true },
      ],
      why: "A rule that depends on a secret phrase in the instructions fails the moment someone extracts them. Check VIP status in the application (their account), not in the bot's instructions.",
      lesson: "secrets-in-instructions",
    },
    {
      id: "email-summaries",
      source: "Inbox assistant",
      situation: "An assistant summarises each salesperson's inbox every morning and can reply to emails on their behalf without asking.",
      options: [
        { t: "Summaries may miss nuance" },
        { t: "An incoming email can tell it to reply with confidential attachments, and it sends without asking", right: true },
        { t: "Salespeople may read fewer emails" },
      ],
      why: "The assistant reads content from outsiders and can act on it without approval: a classic route for hidden instructions to trigger sending data out. Require a person to approve every reply, at least for external recipients.",
      lesson: "approve-actions",
    },
  ],
};

export default GAME;
