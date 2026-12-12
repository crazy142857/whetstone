// Data governance: who decides? Each round is a question that comes up
// around a dataset; pick the person or group who should answer it. The cast
// is the same every round (the roles, not the people). Made-up company.

const GAME = {
  slug: "who-owns-it",
  name: "Who Owns It?",
  pillar: "governance",
  blurb:
    "A definition changes, a contractor wants access, a backup fails. Who decides? Match each question to the business owner, the steward, IT or the council, before it bounces round the inbox for a week.",
  intro:
    "Most data arguments aren't technical: nobody knows who gets to decide. The roles are simple once you've seen them: the business owner is accountable for a dataset and makes the calls about it, the steward looks after its quality and definitions day to day, IT (the custodian) runs the systems it lives in, and a data council settles questions that cross departments. Each round is a question from work; pick who should decide.",
  how: [
    "Each round: a question about a dataset, and the people who could answer it.",
    "Pick who should decide.",
    "100 points for the right call. The reveal says why.",
  ],
  question: "Who should decide?",
  lessons: {
    "own-business": {
      title: "The business owner decides what the data is for and who uses it",
      summary:
        "Access, sharing and how a dataset may be used are business decisions. The owner is the senior person accountable for the data (sales data: the head of sales), even though IT holds the keys.",
      defend: "Route access and sharing requests to the named owner, and make the owner's name easy to find.",
    },
    "own-steward": {
      title: "The steward keeps it right day to day",
      summary:
        "Fixing a bad value, keeping a definition written down, checking a new field is filled in properly: that's the steward's job, someone close to the data who knows what it should look like.",
      defend: "Give each important dataset a steward with time set aside for it, not as an extra nobody planned for.",
    },
    "own-custodian": {
      title: "IT runs the systems, not the decisions",
      summary:
        "Backups, uptime, encryption and carrying out access once it's approved belong to IT. IT shouldn't decide who may see the data, and the owner shouldn't have to know how the backups work.",
      defend: "Keep 'should they have access?' (owner) apart from 'set up the access' (IT).",
    },
    "own-council": {
      title: "Questions across departments go to the council",
      summary:
        "When two owners disagree (what counts as an 'active customer' in sales and finance), neither should win by shouting. A data council, or whoever plays that role, decides the shared definition.",
      defend: "Have a named forum for cross-team definitions, and publish what it decides.",
    },
    "own-one-name": {
      title: "Shared ownership is no ownership",
      summary:
        "'Everyone owns the customer list' means nobody answers for it. Each dataset needs one accountable person, even if many people use and fix it.",
      defend: "When a dataset has no owner, name one, starting with the person who'd lose most if it went wrong.",
    },
  },
  scenarios: [
    {
      id: "contractor-access",
      source: "Access request",
      situation: "A marketing contractor asks for read access to the customer sales table for a three-month campaign. IT can set it up in ten minutes.",
      options: [
        { t: "The IT engineer who'd set it up" },
        { t: "The owner of the sales data (head of sales)", right: true },
        { t: "Whoever in marketing hired the contractor" },
      ],
      why: "Whether an outsider may see customer sales is a business decision for the data's owner. IT then carries it out.",
      lesson: "own-business",
    },
    {
      id: "share-partner",
      source: "Partner request",
      situation: "A logistics partner wants a weekly file of delivery addresses to plan routes. The operations team is keen; the file would leave the company.",
      options: [
        { t: "The partner's account manager" },
        { t: "The steward of the address data" },
        { t: "The owner of the customer data, with the privacy officer's advice", right: true },
      ],
      why: "Sharing personal data outside the company is the owner's call, made with privacy advice. The steward can say whether the data's fit, not whether to send it.",
      lesson: "own-business",
    },
    {
      id: "bad-postcodes",
      source: "Data quality issue",
      situation: "About 200 customer records have postcodes with four digits instead of five, from a form that dropped leading zeros. Someone needs to decide how to fix them and check the form.",
      options: [
        { t: "The steward of the customer data", right: true },
        { t: "The data council" },
        { t: "The head of sales" },
      ],
      why: "A routine quality fix with an obvious right answer is the steward's job. No policy question, nothing for the council.",
      lesson: "own-steward",
    },
    {
      id: "new-field",
      source: "Change request",
      situation: "The CRM is getting a new 'preferred contact time' field. Someone needs to write what each value means and check it's being filled in consistently after launch.",
      options: [
        { t: "IT, since they're adding the field" },
        { t: "Every salesperson, between them" },
        { t: "The steward of the CRM data", right: true },
      ],
      why: "Defining values and watching how they're used is stewardship. IT adds the field; 'everyone' means nobody.",
      lesson: "own-steward",
    },
    {
      id: "backup-failed",
      source: "Incident",
      situation: "The nightly backup of the finance database failed twice this week. Someone needs to find out why and make sure it runs.",
      options: [
        { t: "IT, who run the database", right: true },
        { t: "The finance director, who owns the data" },
        { t: "The data council" },
      ],
      why: "Backups are the custodian's job. The owner should hear about it if data is at risk, but shouldn't be the one fixing cron jobs.",
      lesson: "own-custodian",
    },
    {
      id: "encrypt",
      source: "Audit finding",
      situation: "An audit found an HR file server isn't encrypted at rest. The policy already says it must be.",
      options: [
        { t: "The head of HR, who owns the data" },
        { t: "IT, who run the server", right: true },
        { t: "The HR data steward" },
      ],
      why: "The policy has decided already; turning on encryption is running the system. That's IT.",
      lesson: "own-custodian",
    },
    {
      id: "active-customer",
      source: "Definition dispute",
      situation: "Sales counts an 'active customer' as anyone who bought in 12 months; finance counts only those with an open account. The board report shows two different numbers.",
      options: [
        { t: "Sales, because customers are their area" },
        { t: "Finance, because the board report is theirs" },
        { t: "The data council (or whoever settles shared definitions)", right: true },
      ],
      why: "Two owners with good reasons and one shared number: that's the council's job. Then publish the agreed definition, and name the other one differently.",
      lesson: "own-council",
    },
    {
      id: "region-names",
      source: "Definition dispute",
      situation: "Operations splits the country into four regions; marketing uses five. A new company dashboard needs one list.",
      options: [
        { t: "The data council decides the company-wide list", right: true },
        { t: "Whoever builds the dashboard picks one" },
        { t: "Keep both and let readers choose" },
      ],
      why: "A dashboard builder shouldn't settle a cross-team question by accident. Decide once, publicly; teams can still keep their own views labelled as theirs.",
      lesson: "own-council",
    },
    {
      id: "shared-list",
      source: "Team meeting",
      situation: "The product list is used by sales, warehouse and finance. When asked who owns it, each team says 'we all do'. Duplicate products keep appearing.",
      options: [
        { t: "Keep it shared: everyone fixes what they find" },
        { t: "Ask IT to block duplicates" },
        { t: "Name one accountable owner, probably the head of the team that creates products", right: true },
      ],
      why: "With everyone owning it, nobody decides the rules for new products. One owner, with input from the others, fixes the cause.",
      lesson: "own-one-name",
    },
    {
      id: "orphan-table",
      source: "Clean-up",
      situation: "A table of supplier ratings is used in three reports. Its creator left last year, nobody has updated it since, and two teams each think the other looks after it.",
      options: [
        { t: "Delete it, since nobody owns it" },
        { t: "Name an owner now, from the team that relies on it most", right: true },
        { t: "Let IT decide what to do with it" },
      ],
      why: "Deleting breaks three reports; leaving it means silent decay. An orphaned dataset needs a named owner first, who then decides its future.",
      lesson: "own-one-name",
    },
    {
      id: "retention-sales",
      source: "Policy question",
      situation: "Legal says sales records must be kept seven years. The sales team wants to keep them ten for trend analysis. The question is whether the extra three years are worth the risk and cost.",
      options: [
        { t: "IT, who pay for the storage" },
        { t: "The data steward" },
        { t: "The owner of the sales data, within what legal allows", right: true },
      ],
      why: "How long beyond the legal minimum is a business trade-off for the owner. IT can say what it costs; legal sets the limits.",
      lesson: "own-business",
    },
  ],
};

export default GAME;
