// Classify It: a stack of files from one team's shared drive. The player
// labels each one Public, Internal, Confidential or Restricted, then sees
// who could have opened it under that label. `level` is the index in
// LEVELS. Made-up companies and people throughout.

export const LEVELS = ["Public", "Internal", "Confidential", "Restricted"];

// Who can open a file at each level, in plain words.
export const AUDIENCE = [
  "Anyone on the internet",
  "Everyone in the company",
  "The team that needs it",
  "Named people only, every open logged",
];

export const CI_LESSONS = {
  "ci-public": {
    game: "classify-it",
    title: "Public means already meant for anyone",
    summary:
      "Press releases, the published price list, job ads and the website's FAQ are written to be read by anyone. Labelling them higher only makes people email copies around to get their job done.",
    defend: "Public is for things the company has chosen to publish, or would publish as they are.",
  },
  "ci-internal": {
    game: "classify-it",
    title: "Internal: everyday work",
    summary:
      "The canteen menu, the IT how-to guide, the org chart and the meeting room list are harmless outside, but not written for it. Internal is the right default for most of what a company makes.",
    defend: "If a leak would be awkward but harm no one, Internal is enough.",
  },
  "ci-confidential": {
    game: "classify-it",
    title: "Confidential: harm to the business",
    summary:
      "Supplier contracts, unreleased prices, a product roadmap and sales pipelines would help a competitor or weaken a negotiation if they got out. Only the teams that work on them need to see them.",
    defend: "If a leak would cost the business money or a deal, limit it to the team that needs it.",
  },
  "ci-restricted": {
    game: "classify-it",
    title: "Restricted: harm to people, or the crown jewels",
    summary:
      "Salaries, health and disciplinary records, ID numbers, passwords and keys, and plans for a merger can hurt a person or the whole company if they leak. Only named people should open them, and every open should be logged.",
    defend: "Personal data that could hurt someone, secrets that unlock systems, and market-moving plans are Restricted.",
  },
  "ci-combined": {
    game: "classify-it",
    title: "Put together, it's more sensitive",
    summary:
      "Each staff member's name is in the org chart and many home areas are guessable, but one list of every name with a home address and phone number is a stalker's or a scammer's gift. A combined file can need a higher label than any of its parts.",
    defend: "Label a file by what someone could do with all of it together, not column by column.",
  },
  "ci-over": {
    game: "classify-it",
    title: "Too high is a problem too",
    summary:
      "When everything is marked secret, the label stops meaning anything, people can't find what they need, and they work around the rules by forwarding copies. Over-labelling feels safe but makes real secrets harder to protect.",
    defend: "Use the lowest label that still protects the file, and save Restricted for what truly needs it.",
  },
};

const D = (name, desc, level, lesson, why) => ({ name, desc, level, lesson, why });

export const SCENARIOS = [
  {
    id: "hr-drive",
    team: "HR team's shared drive",
    lesson: "ci-restricted",
    docs: [
      D("Salary review 2027.xlsx", "Every employee's current pay, proposed rise and bonus.", 3, "ci-restricted", "Pay is personal, and one leaked salary sheet sets off months of trouble. Only HR and the people approving the review should open it."),
      D("Job ad - data analyst.docx", "The ad going on the careers page next week.", 0, "ci-public", "It's written to be published. Anything higher only slows the recruiter down."),
      D("Annual leave policy.pdf", "How many days staff get and how to apply.", 1, "ci-internal", "Every employee needs it; it isn't written for outsiders, but a leak would harm no one."),
      D("Medical certificates - March.zip", "Scans of sick-leave notes, some with diagnoses.", 3, "ci-restricted", "Health details are among the most sensitive personal data there is. Named HR staff only."),
      D("Restructuring plan - draft.pptx", "Which teams merge next quarter; not announced yet.", 2, "ci-confidential", "It would unsettle staff and help competitors if it leaked early, but it names no one's personal details. The leadership and HR working group need it."),
    ],
  },
  {
    id: "sales-drive",
    team: "Sales team's shared drive",
    lesson: "ci-confidential",
    docs: [
      D("Price list 2027 - published.pdf", "The prices on the website from January.", 0, "ci-public", "It's on the website. Labelling it higher protects nothing."),
      D("Discount approvals.xlsx", "The lowest price each big customer has been given.", 2, "ci-confidential", "A customer or competitor who saw it would know exactly how far the company bends. Sales and finance only."),
      D("Pipeline Q1.xlsx", "Deals in progress, their value and how likely they are.", 2, "ci-confidential", "It shows who the company is chasing and how badly it needs each deal. Useful to a competitor, harmless to any person."),
      D("Sales team birthday list.xlsx", "First names and birthdays (day and month) of the 12 reps.", 1, "ci-internal", "Day and month alone, shared with the team's consent, is everyday office life."),
      D("Customer contacts export.csv", "Names, mobile numbers and home addresses of 8,000 customers.", 3, "ci-restricted", "Thousands of people's personal contact details: a leak means scam calls for all of them and a report to the regulator. Named people, logged."),
    ],
  },
  {
    id: "it-drive",
    team: "IT team's shared drive",
    lesson: "ci-over",
    docs: [
      D("How to connect to the Wi-Fi.pdf", "Step-by-step guide for new staff.", 1, "ci-over", "Every new joiner needs it. Marking it Restricted means the help desk answers the same question all day."),
      D("Server admin passwords.txt", "Passwords for the production databases.", 3, "ci-restricted", "Passwords unlock everything else. They belong in a password vault with named access, not a shared drive at all."),
      D("Meeting room booking guide.pdf", "Which rooms have screens and how to book them.", 1, "ci-internal", "Harmless if it leaked, but not something to publish. Internal is plenty."),
      D("Network diagram.vsdx", "How the office network, firewalls and servers connect.", 2, "ci-confidential", "An attacker would love a map of the network. The infrastructure team needs it, not the whole company."),
      D("Status page FAQ.md", "Text for the public service status page.", 0, "ci-public", "Written to be shown to customers on the status page."),
    ],
  },
  {
    id: "finance-drive",
    team: "Finance team's shared drive",
    lesson: "ci-restricted",
    docs: [
      D("Annual report 2026.pdf", "The published accounts on the investor page.", 0, "ci-public", "Already published for anyone to read, and the law requires it to be."),
      D("Acquisition target - Project Heron.pptx", "Plan to buy a listed competitor; not announced.", 3, "ci-restricted", "Unannounced deal plans can move a share price; anyone who trades on them breaks the law. Named people only, every open logged."),
      D("Expense claim guide.pdf", "How to claim travel and meals.", 1, "ci-internal", "Every employee needs it, and it holds nothing sensitive."),
      D("Supplier contracts 2027.zip", "Signed terms and prices with the top 20 suppliers.", 2, "ci-confidential", "Leaked terms weaken the next negotiation and may break the contracts' own confidentiality clauses. Procurement and finance only."),
      D("Staff bank accounts.xlsx", "Every employee's bank and account number for payroll.", 3, "ci-restricted", "Bank details for every employee: a fraudster's starting point. Payroll staff only."),
    ],
  },
  {
    id: "marketing-drive",
    team: "Marketing team's shared drive",
    lesson: "ci-public",
    docs: [
      D("Launch press release - final.docx", "Goes out to the media tomorrow at 9am.", 2, "ci-confidential", "Until 9am tomorrow it's an unreleased launch: an early leak spoils the announcement. After it goes out, relabel it Public."),
      D("Brand guidelines.pdf", "Logo, colours and fonts, shared with partner agencies.", 0, "ci-public", "Meant for agencies and partners to use; many companies post theirs openly. Nothing to protect."),
      D("Survey responses - raw.csv", "Answers with respondents' names and emails.", 3, "ci-restricted", "Named answers with email addresses are personal data, and respondents were promised privacy. Analysts get an anonymised copy instead."),
      D("Campaign results summary.pptx", "Click and sign-up numbers by channel, no names.", 1, "ci-internal", "Useful across the company and holds no personal data. Not something to publish, but not a secret either."),
      D("Event photos - staff party.zip", "Photos from the year-end party.", 1, "ci-internal", "Fine to share inside; posting them publicly needs the people in them to agree first."),
    ],
  },
  {
    id: "ops-drive",
    team: "Operations team's shared drive",
    lesson: "ci-combined",
    docs: [
      D("Org chart.pdf", "Names and job titles of all 600 staff.", 1, "ci-internal", "Staff need to know who does what. Many names are on LinkedIn anyway; a leak would harm no one."),
      D("Emergency contact list.xlsx", "Every employee's home address, mobile and next of kin.", 3, "ci-combined", "Every part is ordinary on its own; together, for 600 people, it's a scammer's or stalker's gift. Named people only."),
      D("Warehouse opening hours.pdf", "Hours for deliveries and collections.", 0, "ci-public", "Customers and couriers need it; it's on the website."),
      D("Shift rota - next month.xlsx", "Who works which shift, first names only.", 1, "ci-internal", "Staff need to see it. First names and shifts harm no one."),
      D("Security guard rota with alarm codes.xlsx", "When the site is unstaffed, and the alarm codes.", 3, "ci-restricted", "When the site is empty plus the codes to get in: everything a burglar needs. Restricted, and the codes shouldn't be in a spreadsheet at all."),
    ],
  },
  {
    id: "product-drive",
    team: "Product team's shared drive",
    lesson: "ci-confidential",
    docs: [
      D("Roadmap 2027.pptx", "Features planned for next year, not announced.", 2, "ci-confidential", "A competitor could get ahead of every launch. Product and leadership need it."),
      D("User guide v3.pdf", "Help pages that ship with the app.", 0, "ci-public", "Customers read it; it ships with the product."),
      D("Bug list.xlsx", "Open bugs, including two security holes not yet fixed.", 2, "ci-confidential", "Unfixed security holes are a recipe for attackers. Keep it to the teams fixing them; Restricted is too narrow for a list every engineer works from."),
      D("Team lunch poll.docx", "Where to go for Friday lunch.", 1, "ci-internal", "Harmless anywhere. Internal is the default; Restricted would be silly."),
      D("Usability test videos.zip", "Recordings of customers' faces and voices using the app.", 3, "ci-restricted", "Faces and voices are personal data, recorded for one purpose. Named researchers only, and delete them when the study ends."),
    ],
  },
  {
    id: "legal-drive",
    team: "Legal team's shared drive",
    lesson: "ci-over",
    docs: [
      D("Privacy notice.pdf", "The notice linked from the website footer.", 0, "ci-public", "It's on the website by law. Restricting it would be odd."),
      D("Contract templates.docx", "Blank templates the sales team fills in.", 1, "ci-over", "Blank templates hold no deal. Marking them Confidential makes sales ask legal for a copy every time."),
      D("Dispute with former supplier.pdf", "Lawyer's advice on a lawsuit, privileged.", 3, "ci-restricted", "Legal advice on a live case can lose its protection if it spreads. Named lawyers and executives only."),
      D("Training slides - data protection.pptx", "Slides used in the yearly staff training.", 1, "ci-internal", "Every employee sees them in training. Nothing in them needs protecting."),
      D("Whistleblower reports.zip", "Reports from staff, with their names.", 3, "ci-restricted", "A whistleblower's name getting out can end a career and break the law that protects them. Named investigators only."),
    ],
  },
];
