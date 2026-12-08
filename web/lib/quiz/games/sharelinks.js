// Data security: an audit of a team's shared links and folders. Each round
// is one sharing setting found in the audit; pick the fix, or keep it.
// Made-up company, people and files.

const GAME = {
  slug: "share-link-audit",
  name: "Share Link Audit",
  pillar: "security",
  blurb:
    "Anyone-with-the-link spreadsheets, a contractor who left in March, a folder shared with the whole company. Walk through a real-looking sharing audit and fix what's leaking, without breaking what's fine.",
  intro:
    "Most data leaks at work aren't hacks. They're a link someone shared once and forgot. Every round is one item from your team's sharing audit: who can open it, how, and since when. Decide what to do. Some items are perfectly fine; locking those down only makes people find a worse workaround.",
  how: [
    "Each round: one shared file or folder and its sharing settings.",
    "Pick the fix that closes the gap with the least disruption, or keep it as it is.",
    "100 points for the right call. The reveal says what gave it away.",
  ],
  question: "What should you do with this share?",
  noneLabel: "It's fine: keep it",
  lessons: {
    "share-public-link": {
      title: "'Anyone with the link' is public",
      summary:
        "A link anyone can open travels: forwarded emails, chat history, browser sync, search engines. For personal or confidential data it's the same as posting it.",
      defend: "Share confidential files with named people or groups only, and turn off 'anyone with the link' on them.",
    },
    "share-leavers": {
      title: "Access outlives the job",
      summary:
        "Contractors, leavers and people who changed teams keep every share they were given unless someone removes it. Old access is the easiest way in.",
      defend: "Remove access when a project or contract ends, and review external and individual shares every quarter.",
    },
    "share-expiry": {
      title: "Give outside shares an end date",
      summary:
        "Sharing with an auditor or a supplier is often necessary, but it should end when the work does. An expiry date ends it even when everyone forgets.",
      defend: "Set an expiry on external shares and links, matched to how long the work really needs.",
    },
    "share-too-wide": {
      title: "Share the file, not the folder",
      summary:
        "Sharing a whole folder or drive to get one file across hands over everything in it, including what's added later.",
      defend: "Share the specific file, or a folder made for that audience, rather than a parent folder.",
    },
    "share-edit": {
      title: "View unless they must edit",
      summary:
        "Edit access lets someone change or delete the data, and often reshare it. Most people only need to read.",
      defend: "Give view access by default, and edit only to the people who maintain the file.",
    },
    "share-fine": {
      title: "Some shares are right as they are",
      summary:
        "Public material, a team's own working folder or a time-limited share with a named partner doesn't need fixing. Removing useful access pushes people to email attachments.",
      defend: "Judge each share by what's in it and who can see it, not by how open it looks.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "payroll-public",
      source: "Audit: Finance drive",
      situation: "Payroll_Nov.xlsx (names, bank accounts, salaries) is shared as 'Anyone with the link can view'. It was created for an email to the payroll provider.",
      options: [
        { t: "Switch to the payroll provider's named accounts only and turn off the public link", right: true },
        { t: "Rename the file so it's harder to find" },
        { t: "Add a password to the spreadsheet and keep the link" },
      ],
      why: "Anyone holding the link (in that email thread, forwarded or synced) can open the bank details. Named access fixes that; a new name changes nothing about who can open it.",
      lesson: "share-public-link",
    },
    {
      id: "survey-public",
      source: "Audit: Marketing drive",
      situation: "Customer_Survey_Raw.csv (email addresses and free-text answers) has an 'anyone with the link' share, posted in a company-wide chat so people could 'have a look'.",
      options: [
        { t: "Leave it: only staff are in the chat" },
        { t: "Share a summary without emails with the company, and restrict the raw file to the research team", right: true },
        { t: "Delete the file" },
      ],
      why: "A link in a big chat reaches far beyond the people who need the raw data, and lives on in chat history. Most people only needed the findings; the raw emails stay with the team that runs the survey.",
      lesson: "share-public-link",
    },
    {
      id: "contractor-left",
      source: "Audit: Data team drive",
      situation: "jay.koh@freelance-mail.example still has edit access to the Customer Analytics folder. His contract ended in March.",
      options: [
        { t: "Ask Jay to stop using it" },
        { t: "Change his access to view only" },
        { t: "Remove his access, and check the folder's activity log since March", right: true },
      ],
      why: "His work ended in March, so his access should have too. Removing it closes the door; the activity log shows whether anything was opened or downloaded since.",
      lesson: "share-leavers",
    },
    {
      id: "moved-team",
      source: "Audit: HR drive",
      situation: "Mei moved from HR to Sales six months ago. She can still edit the Disciplinary Cases folder.",
      options: [
        { t: "Remove her access to the HR folder", right: true },
        { t: "Leave it: she's still an employee" },
        { t: "Ask her manager in Sales" },
      ],
      why: "Access follows the job, not the person. Being an employee doesn't make disciplinary files her business any more.",
      lesson: "share-leavers",
    },
    {
      id: "auditor-no-expiry",
      source: "Audit: Finance drive",
      situation: "The external auditors were given view access to the Year-End folder in February. The audit closed in April. The share has no end date.",
      options: [
        { t: "Leave it for next year's audit" },
        { t: "Remove it now, and next year share again with an expiry at the audit's end", right: true },
        { t: "Change it to 'anyone with the link'" },
      ],
      why: "The work ended in April, so should the access. Sharing again next year with an expiry date means it ends on time even if nobody remembers.",
      lesson: "share-expiry",
    },
    {
      id: "supplier-link-forever",
      source: "Audit: Operations drive",
      situation: "A supplier needs this week's stock forecast. Your colleague is about to send a view link with no expiry to the supplier's account manager.",
      options: [
        { t: "Fine as it is" },
        { t: "Send it as an email attachment instead" },
        { t: "Share with the account manager's named account and set the share to expire in a week", right: true },
      ],
      why: "Named and time-limited: the forecast reaches the person who needs it, and the access ends when the week does. An attachment can't be taken back at all.",
      lesson: "share-expiry",
    },
    {
      id: "whole-drive",
      source: "Audit: Data team drive",
      situation: "To give the Sales team one dashboard extract, someone shared the whole 'Data Team' drive with All Sales (140 people). It also holds raw customer tables.",
      options: [
        { t: "Remove the drive share and share the one extract with All Sales", right: true },
        { t: "Move the raw tables into a subfolder" },
        { t: "Keep it: Sales are colleagues" },
      ],
      why: "A drive share covers everything in it, including whatever gets added next week. A subfolder inside a shared drive is still shared. Share the one file they need.",
      lesson: "share-too-wide",
    },
    {
      id: "parent-folder",
      source: "Audit: Legal drive",
      situation: "A law firm was given access to 'Contracts' to review one supplier agreement. Contracts also holds 300 other agreements.",
      options: [
        { t: "Ask the firm to only open the one file" },
        { t: "Leave it: lawyers are bound by confidentiality" },
        { t: "Share only the supplier agreement with them and remove the folder share", right: true },
      ],
      why: "They need one file. Confidentiality duties don't make 299 unrelated contracts their business; share exactly what the job needs.",
      lesson: "share-too-wide",
    },
    {
      id: "edit-everyone",
      source: "Audit: Finance drive",
      situation: "The Budget 2027 sheet has 40 people with edit access. Only the three finance analysts update it; everyone else reads their department's numbers.",
      options: [
        { t: "Remove everyone but the analysts" },
        { t: "Keep edit for the three analysts and change the other 37 to view", right: true },
        { t: "Keep it: version history can undo mistakes" },
      ],
      why: "37 people need to read, not change. View access keeps them informed; edit stays with the people who maintain it. Version history helps after a mistake, but nobody notices a quietly changed cell.",
      lesson: "share-edit",
    },
    {
      id: "edit-reshare",
      source: "Audit: Product drive",
      situation: "A partner agency has edit access to the Product Roadmap doc, and the audit shows they've reshared it with four more people from their side.",
      options: [
        { t: "Ask the agency to stop resharing" },
        { t: "Change the agency to view, turn off resharing, and remove the four extra people unless you agree they need it", right: true },
        { t: "Delete the roadmap and start a new one" },
      ],
      why: "Edit rights usually include resharing. View access plus 'editors can't share' puts you back in charge of who sees the roadmap.",
      lesson: "share-edit",
    },
    {
      id: "public-price-list",
      source: "Audit: Marketing drive",
      situation: "Price_List_2027.pdf is shared as 'anyone with the link'. It's the same price list on the public website, linked from the product pages.",
      options: [
        { t: "Restrict it to staff only" },
        { t: "Set it to expire in 30 days" },
        { t: "Remove the link and email it to customers who ask" },
      ],
      why: "It's published material: the website already shows it to everyone. A public link is the right setting here; locking it down only breaks the website.",
      lesson: "share-fine",
    },
    {
      id: "team-folder",
      source: "Audit: Data team drive",
      situation: "The Data Team Working folder is shared with the Data Team group (6 people) with edit access. The group is kept up to date by IT from the HR system.",
      options: [
        { t: "Change everyone to view" },
        { t: "Add an expiry date of 90 days" },
        { t: "Share it with each person individually instead" },
      ],
      why: "The team edits its own working files, and the group follows HR, so leavers drop off automatically. That's the setup you want; individual shares would be harder to keep tidy.",
      lesson: "share-fine",
    },
  ],
};

export default GAME;
