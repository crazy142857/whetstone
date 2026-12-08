// Data security: everyday calls about access, sharing and keeping personal
// and confidential data where it belongs. Made-up company and people.

const GAME = {
  slug: "access",
  name: "Access Granted?",
  pillar: "security",
  blurb:
    "A new analyst wants the whole HR database. A contractor needs one table. A link is set to \"anyone\". Make the access call that gets work done without leaving the door open.",
  intro:
    "Most data leaks aren't hackers breaking in. They're access nobody took back, a share link set to \"anyone\", a full export where a summary would do, or a test copy of production data. Each round is one of those everyday calls.",
  how: [
    "Each round: an access request or a sharing decision from work.",
    "Pick the call that lets the work happen with the least exposure.",
    "100 points for the best call. The reveal says why the others fall short.",
  ],
  question: "What's the best call?",
  lessons: {
    "least-privilege": {
      title: "Least privilege",
      summary:
        "Give people the access their task needs and no more: the one table, read-only, the columns they use. Every extra permission is something that can leak if their account is ever taken over.",
      defend: "Ask what the task is, then grant the narrowest access that does it. Wider access needs a reason, not a habit.",
    },
    "time-bound": {
      title: "Access should expire",
      summary:
        "Access granted for a project tends to outlive it. Movers keep their old team's access, leavers' accounts stay live, and contractors' logins work long after the contract ends.",
      defend: "Give temporary access an end date, review access when people move, and remove it on the day they leave.",
    },
    "minimise-data": {
      title: "Share the minimum data",
      summary:
        "The safest copy of personal data is the one that never got made. A summary, a sample or a de-identified extract usually answers the question as well as the full export.",
      defend: "Before sharing, cut rows and columns to what's needed, aggregate where you can, and drop or mask identifiers.",
    },
    "safe-sharing": {
      title: "Share through controlled channels",
      summary:
        "\"Anyone with the link\", personal email, USB sticks and chat attachments take data out of the places where access is controlled and logged. Once it's out, you can't take it back.",
      defend: "Share to named people in approved tools, with expiry where possible. Never send confidential data to personal accounts.",
    },
    "test-data": {
      title: "Production data stays in production",
      summary:
        "Copies of real customer data in test systems, laptops and demos get much weaker protection than production. They're a common source of leaks.",
      defend: "Use synthetic or masked data for testing and demos. If real data is truly needed, treat that copy with production's controls.",
    },
    "report-early": {
      title: "Report it straight away",
      summary:
        "When data goes to the wrong place, minutes matter: a recall, a revoked link or a reset password can stop it spreading. Under PDPA and similar laws, some breaches must be notified within days.",
      defend: "Report a possible leak to security at once, even if you caused it and even if you're not sure. Don't try to quietly fix it alone.",
    },
    "verify-request": {
      title: "Verify unusual requests",
      summary:
        "Urgent requests for data from someone senior, a supplier or \"IT\" are a classic route for fraud. The message looks right; the sender isn't who they say.",
      defend: "Check unusual requests through a channel you already trust (a known phone number, the ticketing system) before sending data.",
    },
  },
  scenarios: [
    {
      id: "new-analyst-hr",
      source: "Access request",
      situation:
        "A new analyst is building a headcount dashboard by department. Her manager asks for her to get full access to the HR database, \"so she doesn't have to keep asking\".",
      facts: ["The HR database holds salaries, medical leave notes and home addresses.", "The dashboard needs headcount by department and month."],
      options: [
        { t: "Grant full access: her manager approved it" },
        { t: "Give read access to a headcount view with department and month only", right: true },
        { t: "Refuse: analysts shouldn't touch HR data" },
      ],
      why: "The task needs counts by department, not salaries or medical notes. A view with just those fields lets the dashboard happen and keeps the sensitive columns out of reach. Refusing outright blocks legitimate work and pushes people to workarounds.",
      lesson: "least-privilege",
    },
    {
      id: "contractor-ends",
      source: "Project wrap-up",
      situation:
        "A three-month contractor finished building the sales pipeline last Friday. His warehouse account still works, and the team lead says \"leave it in case we need him for fixes\".",
      options: [
        { t: "Leave it: fixes are likely in the first few weeks" },
        { t: "Change his password and keep the account" },
        { t: "Disable the account now and re-enable with an end date if fixes are needed", right: true },
      ],
      why: "An unused account with real access is exactly what attackers look for, and nobody watches it. Turn it off now; if he's needed later, it takes minutes to grant time-limited access again.",
      lesson: "time-bound",
    },
    {
      id: "team-mover",
      source: "Quarterly access review",
      situation:
        "Wei Ming moved from Finance to Marketing six months ago. The access review shows he still has the Finance team's access to payroll and supplier bank details.",
      options: [
        { t: "Keep it: he might help his old team sometimes" },
        { t: "Remove the Finance access; he can request anything specific he still needs", right: true },
        { t: "Ask him whether he still uses it, and keep it if he says yes" },
        { t: "Leave it until he asks for it to be removed" },
      ],
      why: "Movers quietly collect access from every role they've held. Access should follow the current job: remove what the old role gave, and let a real need come back as a normal request with a reason.",
      lesson: "time-bound",
    },
    {
      id: "agency-export",
      source: "Email from Marketing",
      situation:
        "A marketing agency is planning a campaign and asks for \"the customer list\". The CRM export has names, phone numbers, emails, birthdays and purchase history for 80,000 customers.",
      facts: ["The agency wants to know which age groups and states buy which products."],
      options: [
        { t: "Send the full export over the agency's secure file share" },
        { t: "Send a summary: purchases by age group, state and product, no names or contacts", right: true },
        { t: "Remove names but keep emails and phone numbers so they can de-duplicate" },
      ],
      why: "Their question is about groups, not individuals. A summary answers it with no personal data at all. A secure channel protects the file in transit, but the agency still ends up holding 80,000 people's details it never needed.",
      lesson: "minimise-data",
    },
    {
      id: "anyone-link",
      source: "Shared drive",
      situation:
        "To save time, a colleague shared the quarterly results workbook (before it's announced) with \"Anyone with the link can view\" and pasted the link in a team chat.",
      options: [
        { t: "Fine, as long as the link is only in the team chat" },
        { t: "Add a password to the workbook and keep the link" },
        { t: "Switch it to named people in the team, and check who has opened it", right: true },
      ],
      why: "\"Anyone with the link\" means anyone the link ever reaches: forwarded emails, screenshots, a chat later shared with a partner. For unannounced results, share to named people, and check the access log in case it has already travelled.",
      lesson: "safe-sharing",
    },
    {
      id: "personal-gmail",
      source: "Friday afternoon",
      situation:
        "Aisyah wants to finish a customer churn analysis over the weekend. Her laptop is in for repair, so she plans to email the extract to her personal Gmail and work on her home PC.",
      options: [
        { t: "Fine if she deletes it on Monday" },
        { t: "Zip it with a password first, then email it" },
        { t: "Ask IT for a loaner laptop or remote access instead", right: true },
      ],
      why: "Once the data is in a personal mailbox and on a home PC, the company has no control: no access logs, no remote wipe, backups it can't see. A loaner or remote access lets her work without the data leaving company systems.",
      lesson: "safe-sharing",
    },
    {
      id: "test-copy",
      source: "Developer request",
      situation:
        "The app team wants a copy of the production customer database in the test environment, because \"realistic data finds more bugs\".",
      options: [
        { t: "Copy it: test is inside the company network" },
        { t: "Give them a masked copy with names, contacts and IDs replaced", right: true },
        { t: "Copy it, but only for the next two weeks" },
      ],
      why: "Test environments have more people with access, weaker controls and less monitoring. A masked copy keeps the shapes and volumes that find bugs, without real people's details.",
      lesson: "test-data",
    },
    {
      id: "demo-screenshot",
      source: "Sales demo",
      situation:
        "Sales wants screenshots of the customer dashboard for a pitch deck to a prospect. The dashboard shows real customer names and spending.",
      options: [
        { t: "Blur the names in the screenshots" },
        { t: "Use a demo version of the dashboard filled with made-up data", right: true },
        { t: "Use the real screenshots; the prospect signs an NDA" },
      ],
      why: "Blurring gets missed, can sometimes be reversed, and still shows real spending. A demo dataset makes screenshots safe by design, and can be reused for every pitch.",
      lesson: "test-data",
    },
    {
      id: "wrong-recipient",
      source: "Sent folder",
      situation:
        "Farid realises he sent a file with 2,000 customers' IC numbers and addresses to an external supplier with the same first name as a colleague. It was ten minutes ago.",
      options: [
        { t: "Email the supplier asking them to delete it, and leave it there" },
        { t: "Try to recall the email and say nothing if it works" },
        { t: "Report it to the security or privacy team now, then follow their steps", right: true },
      ],
      why: "A recall often fails, and even a polite deletion request is no proof. Security can act on it properly (logs, legal contact, notification duties under PDPA) only if they hear about it, and the earlier the better. Reporting your own slip is what the process is for.",
      lesson: "report-early",
    },
    {
      id: "ceo-urgent",
      source: "Email, 6:40 pm",
      situation:
        "An email from the CEO's name, sent from a personal-looking address, says she is in a board meeting and urgently needs the full staff salary file sent to this address.",
      options: [
        { t: "Send it: it's the CEO and it's urgent" },
        { t: "Reply asking her to confirm it's really her" },
        { t: "Check with her or her assistant by a known number or internal chat before sending", right: true },
      ],
      why: "Urgency, authority and an unusual channel together are the classic signs of impersonation fraud. Replying to the same email only reaches the fraudster. Confirm through a channel you already trust.",
      lesson: "verify-request",
    },
    {
      id: "vendor-bank-change",
      source: "Supplier email",
      situation:
        "A long-standing supplier emails to say their bank details have changed, with a letter attached, and asks Finance to update them before Friday's payment run.",
      options: [
        { t: "Call the supplier on the number already on file to confirm before changing anything", right: true },
        { t: "Update them: the letter has the supplier's logo and signature" },
        { t: "Reply to the email to ask for a bank statement as proof" },
      ],
      why: "Bank-detail change requests are one of the commonest frauds, often sent from a hacked or look-alike supplier mailbox. A logo proves nothing, and replying goes to the same mailbox. Call a number you already had.",
      lesson: "verify-request",
    },
    {
      id: "shared-login",
      source: "Team chat",
      situation:
        "The team shares one admin login for the reporting tool, \"because licences are expensive\". Someone deleted a key dashboard yesterday and nobody knows who.",
      options: [
        { t: "Change the shared password and tell the team to be careful" },
        { t: "Give each person their own login, with admin only for those who need it", right: true },
        { t: "Keep one login but write a rule against deleting dashboards" },
      ],
      why: "With one shared login nobody can be held to anything, access can't be removed from one person, and everyone has admin. Personal logins with the right level fix all three, and the audit log then shows who did what.",
      lesson: "least-privilege",
    },
    {
      id: "survey-ages",
      source: "Research request",
      situation:
        "A university researcher asks for data on staff wellbeing survey responses. The survey file has names, departments, ages and free-text answers.",
      options: [
        { t: "Remove names and send the rest" },
        { t: "Send it all under a data-sharing agreement" },
        { t: "Remove names and free text, group ages into bands and merge small departments", right: true },
      ],
      why: "Removing names isn't enough: in a small department, age plus department can point to one person, and free text often names people. Banding, merging small groups and dropping free text make re-identification much harder.",
      lesson: "minimise-data",
    },
  ],
};

export default GAME;
