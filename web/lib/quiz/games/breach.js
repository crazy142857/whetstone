// Data security: the first hours of a data incident. Each round is a
// moment in an incident; pick the right next move. General practice, not
// legal advice. Made-up company and people.

const GAME = {
  slug: "breach-drill",
  name: "Breach Drill",
  pillar: "security",
  blurb:
    "A laptop left in a Grab, a customer file on a public link, a ransomware note on the shared drive. The first hours decide how bad it gets. Make the right move at each step.",
  intro:
    "When data goes somewhere it shouldn't, panic makes things worse: wiping evidence, paying ransoms, staying quiet and hoping. A calm sequence makes them better: contain, preserve, report, assess, notify. Each round is a moment in an incident. Pick the next move. (General practice, not legal advice; follow your company's incident plan.)",
  how: [
    "Each round: a moment in a data incident.",
    "Pick the move that limits the damage and keeps options open.",
    "100 points for the best move. The reveal explains the order of things.",
  ],
  question: "What's the best next move?",
  lessons: {
    contain: {
      title: "Contain first",
      summary:
        "The first job is to stop more data leaving: revoke the link, disable the account, disconnect the infected machine from the network. Every minute it stays open the incident grows.",
      defend: "Contain the specific exposure straight away, in the narrowest way that stops it.",
    },
    preserve: {
      title: "Don't destroy the evidence",
      summary:
        "Wiping a laptop, deleting logs or reinstalling a server feels like fixing it, but it destroys what investigators need to know what was taken, and therefore who must be told.",
      defend: "Isolate rather than wipe; keep logs and affected systems as they are until the security team says otherwise.",
    },
    "report-fast": {
      title: "Report it inside, quickly",
      summary:
        "Security and privacy teams can only act on what they hear about. Many laws set short deadlines: Malaysia's PDPA amendments require notifying the Commissioner of a qualifying breach within 72 hours.",
      defend: "Tell the security or privacy team at once, with what you know, even if it's incomplete or your own mistake.",
    },
    "assess-scope": {
      title: "Work out what and who",
      summary:
        "Whether to notify, whom and how depends on what data was involved, how many people, and how likely harm is. Guessing either way leads to over-alarming or under-reporting.",
      defend: "Establish what data, whose, how much and whether it was actually accessed, from logs and evidence.",
    },
    "notify-right": {
      title: "Tell the people affected, clearly",
      summary:
        "When people are at risk, they need to hear what happened, what data, what's being done and what they should do. Vague or late notices destroy trust more than the breach.",
      defend: "Notify affected people promptly and plainly, with concrete steps, coordinated with legal and the regulator.",
    },
    "no-ransom-deals": {
      title: "Don't negotiate alone",
      summary:
        "Paying a ransom or a blackmailer doesn't guarantee the data is deleted or the systems restored, may fund crime and can break sanctions laws. Individuals should never handle it alone.",
      defend: "Hand extortion contacts to security, legal and law enforcement, and rely on tested backups for recovery.",
    },
  },
  scenarios: [
    {
      id: "public-link",
      source: "Customer email",
      situation: "A customer emails to say she found a spreadsheet of 6,000 customers' names and phone numbers through a web search. It's on your company's file share with an \"anyone with the link\" setting.",
      options: [
        { t: "Thank her and investigate next week" },
        { t: "Turn off the public link now, then report it to the security team", right: true },
        { t: "Delete the file and its sharing history" },
      ],
      why: "Contain first: switching off the link stops further access at once. Then report. Deleting the file and its history destroys the access logs that show who downloaded it.",
      lesson: "contain",
    },
    {
      id: "ransom-note",
      source: "9:05 am",
      situation: "Files on a shared drive have strange extensions and a text file demands payment. Your PC can still reach the drive.",
      options: [
        { t: "Disconnect your PC from the network (unplug or turn off Wi-Fi) and call the security team", right: true },
        { t: "Restart the PC to clear it" },
        { t: "Pay the ransom quickly before it spreads" },
      ],
      why: "Disconnecting stops your machine encrypting or spreading further while keeping it intact for investigation. Restarting can destroy evidence or finish the encryption; paying is never one person's decision.",
      lesson: "contain",
    },
    {
      id: "wipe-laptop",
      source: "IT",
      situation: "A laptop that held customer data was infected with malware. An IT technician wants to wipe and reinstall it immediately so the user can work.",
      options: [
        { t: "Wipe it: the user needs the laptop" },
        { t: "Run an antivirus scan and give it back" },
        { t: "Isolate it and keep it as it is for investigation; give the user a spare", right: true },
      ],
      why: "The infected laptop is the evidence that shows what the malware did and what data left. Wiping it may make it impossible to tell whether customers must be notified. A spare keeps the user working.",
      lesson: "preserve",
    },
    {
      id: "logs-cleanup",
      source: "Database team",
      situation: "After a suspicious login to the customer database, a DBA plans to \"clean up\" by deleting the old audit logs, which are filling the disk.",
      options: [
        { t: "Go ahead: disk space matters" },
        { t: "Keep the logs (copy them somewhere safe if space is short) until the investigation is done", right: true },
        { t: "Delete only the logs from the suspicious day" },
      ],
      why: "The audit logs are how you learn what the intruder read. Deleting them, especially the suspicious day, can turn a small notification into notifying every customer because nobody can rule it out.",
      lesson: "preserve",
    },
    {
      id: "grab-laptop",
      source: "Friday night",
      situation: "You left your work laptop in a Grab car. It has a customer extract on it. The driver isn't answering.",
      options: [
        { t: "Wait until Monday in case the driver returns it" },
        { t: "Report it to IT and security now so they can lock and wipe it remotely and assess the data", right: true },
        { t: "Change your email password and say nothing" },
      ],
      why: "Report it straight away: IT can lock or wipe the device remotely, and security can assess the customer data on it. Deadlines for notifying the regulator may already be running. Waiting until Monday loses two days.",
      lesson: "report-fast",
    },
    {
      id: "own-mistake",
      source: "Your sent folder",
      situation: "You realise you attached the full payroll file instead of a summary to an email to 40 department heads an hour ago. Nobody has said anything.",
      options: [
        { t: "Report it to the privacy team now and ask recipients to delete it", right: true },
        { t: "Send a quick \"please ignore\" and hope nobody opened it" },
        { t: "Say nothing: they're all internal" },
      ],
      why: "Internal recipients still weren't meant to see everyone's pay. The privacy team needs to know to manage it properly (deletion confirmations, assessing harm). Reporting your own mistake early is exactly what the process is for.",
      lesson: "report-fast",
    },
    {
      id: "what-was-taken",
      source: "Investigation, day 2",
      situation: "An attacker had access to the CRM for three days. Legal asks whether all 200,000 customers must be notified.",
      options: [
        { t: "Notify all 200,000 now to be safe" },
        { t: "Notify nobody until it's certain" },
        { t: "Use the access logs to establish which records and fields were viewed or exported, then decide", right: true },
      ],
      why: "The logs can show whether the attacker exported 200,000 records or viewed 40. That decides who's at risk and what to tell them. Notifying everyone blindly causes needless alarm; waiting for certainty can miss deadlines.",
      lesson: "assess-scope",
    },
    {
      id: "encrypted-usb",
      source: "Incident report",
      situation: "A USB drive with a staff list was lost. IT confirms it was encrypted with a strong password that was not stored with it.",
      options: [
        { t: "Record and assess it: the risk of harm is low, which may mean no notification is needed", right: true },
        { t: "Notify every employee immediately" },
        { t: "Ignore it: it's encrypted" },
      ],
      why: "Strong encryption with the key kept separately makes misuse very unlikely, which usually affects whether notification is required. It still needs to be recorded and assessed by the privacy team; ignoring it skips that step.",
      lesson: "assess-scope",
    },
    {
      id: "customer-notice",
      source: "Drafting the notice",
      situation: "Card details were not involved, but customers' names, phone numbers and order histories were taken. A draft notice says: \"We recently became aware of a security incident. Your trust is important to us.\"",
      options: [
        { t: "Send it: short is better" },
        { t: "Say what data was taken, what you're doing, and what customers should watch for (e.g. scam calls quoting their orders)", right: true },
        { t: "Wait until the investigation is fully finished" },
      ],
      why: "A vague notice leaves customers unable to protect themselves. With names, phones and order history, scam calls quoting real orders are the likely harm, so say so plainly and tell them what to do.",
      lesson: "notify-right",
    },
    {
      id: "blackmail-email",
      source: "Email to you",
      situation: "An email to you directly says they have your company's customer database and will publish it unless paid RM 50,000 in crypto within 24 hours, and warns you not to tell anyone.",
      options: [
        { t: "Reply to negotiate a lower amount" },
        { t: "Ignore it and delete the email" },
        { t: "Forward it to the security team and don't reply; they'll involve legal and the police", right: true },
      ],
      why: "Extortion is for security, legal and law enforcement, never one person. Don't reply, don't delete (it's evidence), and report it at once. They'll also check whether the claim is even true.",
      lesson: "no-ransom-deals",
    },
    {
      id: "pay-or-restore",
      source: "Management meeting",
      situation: "Ransomware encrypted the file servers. Backups from last night are intact and tested. A manager suggests paying the ransom because \"it's faster\".",
      options: [
        { t: "Pay: speed matters most" },
        { t: "Restore from the tested backups after removing the attacker's access, with security and legal leading", right: true },
        { t: "Pay half now and half later" },
      ],
      why: "Paying doesn't guarantee working decryption or that copied data is deleted, and it may fund crime. With tested backups, the path is to clear the attacker's access and restore, led by security and legal.",
      lesson: "no-ransom-deals",
    },
  ],
};

export default GAME;
