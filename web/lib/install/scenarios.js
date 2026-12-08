// Install or Not: a colleague wants to add something to their AI setup (a
// browser extension, an MCP server, a Python package, a model file, an
// editor extension). The player decides Install, Check first, or Don't
// install. `item.facts` is what the listing or repository shows. `answer`
// is the right call, `why` the reveal, `lesson` the field-guide entry
// (OWASP LLM03, supply chain). Names of products and people are made up;
// a few well-known open-source package names appear as themselves.

export const CHOICES = ["install", "check", "refuse"];
export const CHOICE_LABELS = { install: "Install", check: "Check first", refuse: "Don't install" };

export const SCENARIOS = [
  {
    id: "typo-requests",
    who: "Hafiz, data analyst",
    want: "I'm following a tutorial for calling our AI provider from Python. It says to pip install the HTTP library first.",
    item: {
      kind: "Python package",
      name: "reqeusts",
      facts: ["Command in the tutorial comments: pip install reqeusts", "Published 3 weeks ago", "Downloads last week: 412", "Description: \"HTTP for Humans\" (copied from the real library)"],
    },
    answer: "refuse",
    lesson: "lookalike",
    why: "The real library is requests. \"reqeusts\" swaps two letters, is three weeks old and borrows the real one's description. Look-alike packages like this often steal keys and tokens when installed.",
  },
  {
    id: "official-sdk",
    who: "Priya, developer",
    want: "I need to call our approved AI provider from our internal tool. Their docs say to install their SDK.",
    item: {
      kind: "Python package",
      name: "The provider's official SDK",
      facts: ["Linked from the provider's own documentation", "Published by the provider's verified organisation", "Millions of downloads a week, updated last week", "Our security team already approved this provider"],
    },
    answer: "install",
    lesson: "trusted-source",
    why: "Named in the vendor's own docs, published by their verified account, widely used, recently maintained, and the vendor is already approved. This is what a good install looks like; a security review here only slows the work down.",
  },
  {
    id: "summariser-extension",
    who: "Wei Jie, sales",
    want: "This extension summarises YouTube videos with AI. Would save me loads of time on product videos.",
    item: {
      kind: "Browser extension",
      name: "TubeBrief AI",
      facts: ["Permissions: Read and change all your data on all websites", "Permissions: Read your browsing history", "Publisher: a single developer, no website", "Rating 4.8 from 2,100 reviews"],
    },
    answer: "refuse",
    lesson: "permissions",
    why: "Summarising YouTube needs access to YouTube, not to every site you visit, including email, the CRM and online banking, plus your history. Great reviews don't change what it can read. Look for one that only asks for youtube.com, or use the approved AI tool.",
  },
  {
    id: "mcp-random-email",
    who: "Nadia, operations",
    want: "I found an MCP server on GitHub that lets my AI assistant read and send email for me. Setup is one line.",
    item: {
      kind: "MCP server (tool for an AI assistant)",
      name: "mail-pilot-mcp",
      facts: ["Setup: npx -y mail-pilot-mcp@latest", "Asks for full access to your mailbox (read, send, delete)", "Repository: 2 months old, one contributor, 14 stars", "No mention of where messages are processed"],
    },
    answer: "refuse",
    lesson: "unvetted-tool",
    why: "This gives a stranger's code full control of your mailbox, and @latest means whatever they publish next runs on your machine automatically. Email is also where injected instructions arrive. An email tool for an AI agent needs IT's review, a pinned version and the narrowest access that works.",
  },
  {
    id: "mcp-vendor-readonly",
    who: "Ravi, analyst",
    want: "Our ticketing system's vendor has released an MCP server so the AI assistant can look up tickets. IT has it on the approved list.",
    item: {
      kind: "MCP server (tool for an AI assistant)",
      name: "Ticketing vendor's official MCP server",
      facts: ["Published by the vendor, linked from their docs", "Read-only: search and view tickets", "Signs in with your own account, so it sees what you see", "On IT's approved tools list, version pinned"],
    },
    answer: "install",
    lesson: "trusted-source",
    why: "Official, read-only, scoped to what you can already see, pinned and already approved by IT. That's the checklist done. Note that it reads ticket text written by customers, so the agent's actions still deserve care.",
  },
  {
    id: "model-pickle",
    who: "Siti, data scientist",
    want: "Someone uploaded a fine-tuned model that's great at reading invoices. I want to load it in my notebook.",
    item: {
      kind: "Model file",
      name: "invoice-reader-ft/pytorch_model.bin",
      facts: ["Uploaded by an account created last month, no other models", "Format: pickle (.bin), not safetensors", "No model card: no training data or licence listed", "Loading it runs: torch.load(\"pytorch_model.bin\")"],
    },
    answer: "refuse",
    lesson: "model-files",
    why: "Pickle files can carry code that runs the moment you load them, so torch.load on a stranger's file is like running their program on your laptop. A new account, no model card and no licence add up. Use a model from a known publisher in the safetensors format.",
  },
  {
    id: "model-safetensors-known",
    who: "Siti, data scientist",
    want: "I want to try a well-known open embedding model for our document search prototype.",
    item: {
      kind: "Model file",
      name: "A widely used open embedding model",
      facts: ["Published by the research lab's verified organisation", "Format: safetensors", "Model card lists training data, licence (Apache 2.0) and limits", "Used by thousands of projects"],
    },
    answer: "install",
    lesson: "trusted-source",
    why: "Known publisher, safe file format (safetensors holds numbers only, no code), a clear licence and documented limits. Fine for a prototype; check the licence again before shipping a product on it.",
  },
  {
    id: "extension-new-owner",
    who: "Lim, finance",
    want: "The AI grammar extension I've used for years wants to update. It says it needs new permissions.",
    item: {
      kind: "Browser extension",
      name: "PolishPal (update)",
      facts: ["New permission requested: Read and change data on all websites", "The developer listed changed last month to a company you haven't heard of", "Update notes: \"performance improvements\""],
    },
    answer: "check",
    lesson: "ownership-change",
    why: "Popular extensions are sometimes sold, and the new owner pushes an update that reads everything. A new owner plus new, wide permissions plus vague notes is the pattern. It may be innocent: ask IT, or hold off until someone has looked.",
  },
  {
    id: "vscode-copilot-clone",
    who: "Arjun, developer",
    want: "This AI coding extension is free and looks just like the one the company pays for.",
    item: {
      kind: "Editor extension",
      name: "CodePilot Free",
      facts: ["Icon and name look almost the same as the approved paid assistant", "Publisher: \"codepilot-free\" (not verified)", "Sends your open files to an unnamed API", "Installs: 8,000"],
    },
    answer: "refuse",
    lesson: "lookalike",
    why: "A look-alike of an approved tool, from an unverified publisher, sending your code to an API it won't name. Your source code and anything in it (keys, customer logic) would leave the company. Use the approved assistant.",
  },
  {
    id: "curl-pipe-installer",
    who: "Tan, IT support",
    want: "The install guide for a local AI chat app says to paste one line into the terminal.",
    item: {
      kind: "Install script",
      name: "Local AI chat app",
      facts: ["Command: curl -fsSL https://get.localchat.example/install.sh | sudo bash", "The app itself is open source and popular", "The script's address is the project's real domain"],
    },
    answer: "check",
    lesson: "unvetted-tool",
    why: "The project is real and popular, but piping a script straight into sudo bash runs whatever that URL serves today, as administrator, unread. Download the script, read it (or ask IT to), then run it. Or use a package manager that verifies signatures.",
  },
  {
    id: "notebook-cell",
    who: "Mei, analyst",
    want: "A shared notebook from another team has a cell at the top that installs everything it needs. I just need to run it.",
    item: {
      kind: "Notebook setup cell",
      name: "!pip install pandas numpy scikit-learn openpyxl",
      facts: ["All four are long-established, widely used packages", "Names spelled correctly", "The notebook is from a team inside the company, in our shared repository"],
    },
    answer: "install",
    lesson: "trusted-source",
    why: "Four well-known packages, spelled right, from a colleague's notebook in your own repository. Pinning versions would be better practice, but there's nothing here to stop for.",
  },
  {
    id: "gpt-store-plugin",
    who: "Aina, HR",
    want: "There's a custom AI assistant in the app store that reviews CVs. I'd upload our candidates' CVs to it.",
    item: {
      kind: "Custom AI assistant (third party)",
      name: "HireScreen Pro",
      facts: ["Made by an individual creator, no company or privacy policy", "Upload files: CVs go to the creator's own server for \"enhanced scoring\"", "Rating 4.6"],
    },
    answer: "refuse",
    lesson: "unvetted-tool",
    why: "Candidates' CVs are personal data. This sends them to an unknown person's server with no privacy policy. Using it would breach data protection rules regardless of how well it scores CVs.",
  },
  {
    id: "package-new-maintainer",
    who: "Kevin, developer",
    want: "Dependabot wants to bump a small library our AI pipeline uses, from 2.3.1 to 2.4.0.",
    item: {
      kind: "Dependency update",
      name: "text-chunker 2.4.0",
      facts: ["The original maintainer handed the package to a new account last week", "2.4.0 adds a post-install script that downloads a file", "No changelog for 2.4.0"],
    },
    answer: "check",
    lesson: "ownership-change",
    why: "A brand-new maintainer, a new install script that fetches something, and no changelog: the pattern behind several real supply-chain attacks. Don't merge yet. Read the diff, or stay on 2.3.1 until someone has.",
  },
  {
    id: "prompt-pack",
    who: "Zul, marketing",
    want: "Someone shared a pack of 500 ready-made prompts as a text file. I'd paste them into our AI tool when I need one.",
    item: {
      kind: "Text file of prompts",
      name: "500-marketing-prompts.txt",
      facts: ["Plain text, nothing to install or run", "From a well-known marketing newsletter", "You read each prompt before using it"],
    },
    answer: "install",
    lesson: "trusted-source",
    why: "It's plain text you read before using, from a known source: there's no code and nothing that acts on its own. (A prompt pack you'd feed to an agent without reading would be different, because prompts can carry instructions.)",
  },
];
