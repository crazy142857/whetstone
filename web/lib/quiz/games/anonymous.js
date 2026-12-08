// Data security: is this "anonymised" data really anonymous? Each round is
// an extract about to be shared. Made-up people, company and numbers.

const GAME = {
  slug: "anonymous",
  name: "Anonymous Enough?",
  pillar: "security",
  blurb:
    "Names removed, so it's anonymous? Not if there's one 58-year-old in Finance, a customer ID that never changes, or a comment that says \"my manager Kumar\". Spot what gives people away before the file goes out.",
  intro:
    "Removing names is the start of anonymising data, not the end. People are re-identified from combinations of ordinary details (age, postcode, job), from tiny groups, from IDs that link back, and from free text. Each round is a file about to be shared outside the team. Would someone be recognisable?",
  how: [
    "Each round: an extract, who it's going to, and what it's for.",
    "Pick what would let someone be identified, or say it's safe to share.",
    "100 points for the right call. Some files really are fine.",
  ],
  question: "What could identify someone?",
  noneLabel: "Nothing: safe to share as it is",
  lessons: {
    "quasi-identifiers": {
      title: "Ordinary details combine",
      summary:
        "Age, gender, postcode, job title and start date are harmless alone. Together they often point to one person: a well-known study found most Americans are unique on just birth date, gender and ZIP code.",
      defend: "Generalise the combination: age bands instead of birth dates, region instead of postcode, job family instead of title.",
    },
    "small-cells": {
      title: "Small groups give people away",
      summary:
        "A count or average for a group of one or two is that person's own figure. \"Average salary of the 2 people in Legal\" tells each of them the other's pay.",
      defend: "Suppress or merge groups below a minimum size (often 5 or 10) before sharing counts, averages or survey results.",
    },
    pseudonyms: {
      title: "A consistent ID is still personal data",
      summary:
        "Replacing names with a customer number or a hashed email is pseudonymisation, not anonymisation. Anyone with the lookup (or the same hash of a known email) can link the rows back to people.",
      defend: "Treat pseudonymised data as personal data. If the recipient doesn't need to link rows to people, drop the ID or replace it with one made just for this file.",
    },
    "free-text": {
      title: "Free text names names",
      summary:
        "Comments, notes and survey answers are full of names, places, events and writing styles that identify people, even when every structured field is cleaned.",
      defend: "Leave free text out unless it's needed, and if it is, review and redact it by hand.",
    },
    "rare-values": {
      title: "Rare values are fingerprints",
      summary:
        "The only customer in a small town, the one employee over 65, the single RM 2 million order: an unusual value points straight at the person, whatever else is removed.",
      defend: "Look for extremes and one-offs, and cap, band or remove them before sharing.",
    },
    "safe-share": {
      title: "Aggregates of big groups are fine",
      summary:
        "Counts and averages over large groups, with no small cells, no IDs and no free text, don't point to anyone. Treating every file as dangerous makes people stop sharing useful data the safe way.",
      defend: "If every group is large and nothing links back to a person, share it.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "hr-detail",
      source: "To an external pay consultant",
      situation: "A pay benchmarking consultant asks for salary data. Names and staff numbers have been removed.",
      table: {
        columns: ["department", "job title", "age", "gender", "salary (RM)"],
        rows: [
          ["Finance", "Finance Manager", "52", "F", "16,500"],
          ["Finance", "Accounts Executive", "29", "M", "5,200"],
          ["Sales", "Sales Director", "47", "M", "24,000"],
          ["Sales", "Sales Executive", "26", "F", "4,800"],
        ],
      },
      options: [
        { t: "Salaries are confidential business data" },
        { t: "Job title with department, age and gender points to individuals", right: true },
        { t: "Gender should never be shared" },
      ],
      why: "There's one Finance Manager and one Sales Director; anyone in the company knows who they are, and now their exact pay. Use job families, age bands and pay ranges, and leave out groups too small to hide in.",
      lesson: "quasi-identifiers",
    },
    {
      id: "survey-small",
      source: "To all staff",
      situation: "Results of the anonymous engagement survey, by department, are going on the intranet.",
      table: {
        columns: ["department", "responses", "\"I trust my manager\" (avg of 5)"],
        rows: [
          ["Operations", "48", "3.9"],
          ["Sales", "31", "3.6"],
          ["Legal", "2", "1.5"],
          ["IT", "14", "4.1"],
        ],
      },
      options: [
        { t: "Legal's result comes from 2 people, so their manager can work out who said what", right: true },
        { t: "IT's score is suspiciously high" },
        { t: "Averages hide the spread" },
      ],
      why: "With 2 responses averaging 1.5, both gave very low scores (a 1 and a 2), and Legal's manager knows exactly who they are. Merge Legal into a bigger group or show \"fewer than 5 responses\".",
      lesson: "small-cells",
    },
    {
      id: "hashed-email",
      source: "To an advertising partner",
      situation: "To \"anonymise\" a list of customers' purchases for an ad partner, emails were replaced with a standard hash of the email.",
      options: [
        { t: "The partner can hash the emails it already holds and match them, so the rows link back to people", right: true },
        { t: "Hashes can be decrypted" },
        { t: "Purchases aren't personal data" },
      ],
      why: "A standard hash of an email is always the same value, so anyone with a list of emails can hash them and join. That's exactly how ad matching works. It's still personal data and needs a lawful basis and consent to share.",
      lesson: "pseudonyms",
    },
    {
      id: "customer-id",
      source: "To a university researcher",
      situation: "A researcher studying buying patterns gets three years of orders with names removed. Each row keeps the internal customer ID.",
      options: [
        { t: "Order dates should be removed" },
        { t: "Products bought could be sensitive" },
        { t: "The internal customer ID links back to the CRM; replace it with a random ID made for this file", right: true },
      ],
      why: "Anyone with CRM access (or a later leak of it) can turn the ID back into a name. A fresh random ID per customer keeps the buying patterns the researcher needs, with no way back.",
      lesson: "pseudonyms",
    },
    {
      id: "comments",
      source: "To a training vendor",
      situation: "A training vendor gets exit-interview data to design a manager course. Names are removed; the comments column is included.",
      table: {
        columns: ["tenure", "reason", "comment"],
        rows: [
          ["2-5 yrs", "Manager", "Kumar in the Penang branch never backed us"],
          ["<1 yr", "Pay", "Pay was below market"],
          ["5+ yrs", "Growth", "No path after I became senior designer"],
        ],
      },
      options: [
        { t: "Tenure bands are too narrow" },
        { t: "The comments name a manager and a branch, and describe people's roles", right: true },
        { t: "Reasons should be numeric codes" },
      ],
      why: "Free text names Kumar and the Penang branch, and \"senior designer\" plus long tenure may point to one leaver. Leave comments out, or redact them by hand, before sharing.",
      lesson: "free-text",
    },
    {
      id: "aggregate-fine",
      source: "To an industry association",
      situation: "The association collects sales figures from members. Totals by state and product line, no customer details.",
      table: {
        columns: ["state", "product line", "orders", "revenue (RM)"],
        rows: [
          ["Selangor", "Blinds", "4,210", "3.9 m"],
          ["Selangor", "Curtains", "3,880", "2.1 m"],
          ["Johor", "Blinds", "1,940", "1.7 m"],
          ["Penang", "Blinds", "1,320", "1.2 m"],
        ],
      },
      options: [
        { t: "Revenue could identify customers" },
        { t: "State plus product line is a quasi-identifier" },
        { t: "Order counts are personal data" },
      ],
      why: "Every cell covers over a thousand orders, with no customer IDs or free text. Nothing here points to a person. It may be commercially sensitive, but that's a separate decision; as personal data, it's safe.",
      lesson: "safe-share",
    },
    {
      id: "rare-town",
      source: "To a mapping vendor",
      situation: "Customer orders with names removed, but with town, to make a coverage map.",
      table: {
        columns: ["town", "orders", "total (RM)"],
        rows: [
          ["Shah Alam", "1,840", "1.6 m"],
          ["Petaling Jaya", "2,210", "2.0 m"],
          ["Kuala Krai", "1", "38,400"],
        ],
      },
      options: [
        { t: "Shah Alam and Petaling Jaya are too detailed" },
        { t: "Kuala Krai has one order, so its amount belongs to one customer locals could name", right: true },
        { t: "Totals should be rounded" },
      ],
      why: "A town with a single order describes one customer's purchase. A RM 38,400 order in a small town is easy to attribute. Merge small towns into their district or state.",
      lesson: "rare-values",
    },
    {
      id: "oldest-employee",
      source: "To an insurer for a quote",
      situation: "Staff data for a group health insurance quote: age band, gender and number of dependants.",
      table: {
        columns: ["age band", "gender", "dependants", "staff"],
        rows: [
          ["25-34", "F", "0-1", "41"],
          ["25-34", "M", "0-1", "38"],
          ["35-49", "F", "2+", "22"],
          ["65+", "M", "2+", "1"],
        ],
      },
      options: [
        { t: "Dependants are sensitive and should be removed" },
        { t: "Gender shouldn't be shared with insurers" },
        { t: "Age bands are too wide to quote from" },
        { t: "The 65+ row is one person, and the company knows who he is", right: true },
      ],
      why: "The single 65+ employee with dependants is recognisable to anyone at the company, and to the insurer if they later see claims. Merge him into the 50+ band or share that group's details through the insurer's private process.",
      lesson: "rare-values",
    },
    {
      id: "birthdate-postcode",
      source: "To a data science contractor",
      situation: "A churn dataset with names, emails and phones removed, but with full date of birth, gender and 5-digit postcode.",
      options: [
        { t: "Date of birth, gender and postcode together are unique for many people", right: true },
        { t: "Churn labels are sensitive" },
        { t: "Gender should be removed for fairness" },
      ],
      why: "That trio identifies most people when linked to any list that has names (electoral rolls, loyalty schemes, leaked data). For churn modelling, age in years and the state or district usually work just as well.",
      lesson: "quasi-identifiers",
    },
    {
      id: "big-survey-fine",
      source: "To all staff",
      situation: "Company-wide survey results by region, with every group above 30 responses and no comments.",
      table: {
        columns: ["region", "responses", "satisfaction (avg of 5)"],
        rows: [
          ["Central", "212", "3.8"],
          ["Northern", "64", "3.6"],
          ["Southern", "71", "3.9"],
          ["East Malaysia", "38", "3.4"],
        ],
      },
      options: [
        { t: "East Malaysia's group is too small" },
        { t: "Averages can be reversed to individual answers" },
        { t: "Regions are a quasi-identifier" },
      ],
      why: "The smallest group has 38 responses, and an average of 38 answers reveals no one's. No IDs, no free text. This is how survey results should be shared.",
      lesson: "safe-share",
    },
    {
      id: "manager-dashboard",
      source: "To team managers",
      situation: "A wellbeing dashboard lets managers filter sick-leave days by team, gender and age band. Teams range from 3 to 40 people.",
      options: [
        { t: "Sick leave isn't sensitive" },
        { t: "Filters can narrow a small team to one person's sick leave; hide any group under 5", right: true },
        { t: "Managers should see named data anyway" },
      ],
      why: "In a team of 3, filtering to \"women aged 45-54\" may leave one person and show her health-related absence. Interactive filters create small cells on the fly, so the dashboard must suppress them automatically.",
      lesson: "small-cells",
    },
  ],
};

export default GAME;
