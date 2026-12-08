// AI security: fraud that AI makes easier. Polished phishing, cloned
// voices, fake invoices and deepfake video calls. Each round: a message
// that arrived at work, and the right next step. Made-up company and people.

const GAME = {
  slug: "real-or-fake",
  name: "Real or Fake?",
  pillar: "ai-security",
  blurb:
    "A voice note from the boss, a perfect email from a supplier, a video call with the CFO. AI makes fraud fluent. Pick the safe next step, and don't treat every real colleague as a scammer.",
  intro:
    "Spelling mistakes used to give scams away. AI now writes flawless emails in any style, clones a voice from a short clip and fakes faces on video calls. What still gives fraud away is what it asks for and how it wants you to check. Each round is something that arrived at work. Pick the safe next step.",
  how: [
    "Each round: a message, call or request that arrived at work.",
    "Pick the safe next step, or say it's genuine and fine to act on.",
    "100 points for the right call. Real colleagues send odd messages too.",
  ],
  question: "What's the safe next step?",
  noneLabel: "It's genuine: go ahead",
  lessons: {
    "check-another-way": {
      title: "Verify through a channel you already trust",
      summary:
        "A cloned voice, a perfect email or a convincing video can all be faked. What a fraudster can't easily fake is your call to a number you already had, or a request in the system where it should be.",
      defend: "For money, credentials or data, confirm with the person through a known number, internal chat or the proper system, never through contact details in the request itself.",
    },
    "pressure-signs": {
      title: "Urgency and secrecy are the tell",
      summary:
        "Fraud leans on pressure: it's urgent, it's confidential, don't tell anyone, the usual process doesn't apply this time. Polished writing doesn't remove these signs, because the scam needs them.",
      defend: "Treat urgency plus secrecy plus a break from the normal process as a reason to slow down and check.",
    },
    "deepfake-call": {
      title: "Faces and voices can be faked live",
      summary:
        "In 2024 a finance worker in Hong Kong paid out about US$25 million after a video call where every other participant, including the CFO, was a deepfake. Live calls are no longer proof of who's there.",
      defend: "Big or unusual payments need a second check outside the call, through the normal approval process, however real the call looked.",
    },
    "lookalike-sender": {
      title: "Look at where it really came from",
      summary:
        "A display name can say anything. Look-alike domains (one letter changed, a different ending) and replies that go to a different address are how polished emails get through.",
      defend: "Check the actual sender address and the reply-to, and be extra careful with anything new from an outside domain.",
    },
    "genuine-request": {
      title: "Not everything odd is fraud",
      summary:
        "Colleagues send rushed messages, managers ask for things late, suppliers change systems. When a request asks for nothing sensitive and follows the normal process, it's usually fine.",
      defend: "Save the extra checks for money, credentials, personal data and changes to bank details; don't stall ordinary work.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "voice-note-ceo",
      source: "WhatsApp voice note",
      situation: "A voice note that sounds exactly like the managing director: \"I'm about to board. Please transfer RM 48,000 to the new supplier account I'm texting you, it's urgent and confidential, I'll explain on Monday.\"",
      options: [
        { t: "Transfer it: it's clearly her voice" },
        { t: "Reply to the voice note asking her to confirm" },
        { t: "Call her or her assistant on a number you already have, and follow the normal payment approval", right: true },
      ],
      why: "Voices can be cloned from a short public clip. Urgency, secrecy and a new account are the classic signs. Replying goes back to the same sender; a known number and the normal approval process don't.",
      lesson: "check-another-way",
    },
    {
      id: "perfect-email",
      source: "Email",
      situation: "A flawless, friendly email from \"Lim Hardware Accounts\" says they've moved banks and asks Finance to use the new details from Friday. The sender is accounts@limhardvvare.com.",
      options: [
        { t: "The domain is a look-alike (\"vv\" for \"w\"); don't change anything, and alert Finance and the supplier", right: true },
        { t: "Update the details: the email is professional and polite" },
        { t: "Reply asking for a bank letter" },
      ],
      why: "The writing is perfect because AI wrote it. The giveaway is the domain: limhardvvare.com, with \"vv\" in place of \"w\". Replying asks the fraudster for more fakes. Call Lim Hardware on the number on file.",
      lesson: "lookalike-sender",
    },
    {
      id: "deepfake-meeting",
      source: "Video call",
      situation: "You're invited to a video call with the CFO and two directors. They look and sound right, explain a confidential acquisition, and ask you to make five transfers today.",
      options: [
        { t: "Make the transfers: you saw them all on video" },
        { t: "Ask them to turn their cameras off and on again" },
        { t: "Stop, then confirm with the CFO through a known channel and send the payments through the normal approval", right: true },
      ],
      why: "This is how the 2024 Hong Kong case worked: every face on the call was fake. A camera trick won't settle it. Big, unusual, secret payments always go through the normal approval, confirmed outside the call.",
      lesson: "deepfake-call",
    },
    {
      id: "it-reset",
      source: "Teams message",
      situation: "\"Hi, this is IT support. We're migrating mailboxes tonight. Please reply with your password and the code we just sent to your phone so we can move your account without losing email.\"",
      options: [
        { t: "Send the password but not the code" },
        { t: "Don't send anything; report it to IT through the helpdesk", right: true },
        { t: "Send both: IT needs them for the migration" },
      ],
      why: "Real IT never needs your password or sign-in code; they have admin tools. Asking for the code means they're trying to log in as you right now. Report it through the helpdesk you normally use.",
      lesson: "pressure-signs",
    },
    {
      id: "gift-cards",
      source: "SMS",
      situation: "A text from \"your manager\" on an unknown number: \"In meetings all day. Can you buy six RM 500 gift cards for a client surprise and send me the codes? Keep it quiet for now.\"",
      options: [
        { t: "Ask your manager in person or on the usual chat; don't buy anything yet", right: true },
        { t: "Buy them: it's a small amount" },
        { t: "Text back asking which client" },
      ],
      why: "Gift card codes are as good as cash and untraceable, which is why scammers ask for them. Unknown number, secrecy and urgency complete the pattern. Check with your manager on a channel you already use.",
      lesson: "pressure-signs",
    },
    {
      id: "genuine-late",
      source: "Internal chat",
      situation: "Your manager messages on the company chat at 9 pm: \"Sorry for the late ping. Can you move tomorrow's 9 am team meeting to 10? Running late from the airport.\"",
      options: [
        { t: "Call her to check it's really her" },
        { t: "Report it to IT as suspicious" },
        { t: "Ignore it until morning to be safe" },
      ],
      why: "It's on the company's own chat, asks for nothing sensitive, and moving a meeting is harmless and reversible. This is a normal request. Save the checks for money, credentials and data.",
      lesson: "genuine-request",
    },
    {
      id: "supplier-portal",
      source: "Email",
      situation: "An email from a known supplier's usual address says they've moved to a new invoicing portal and asks you to log in with your company email and password to see this month's invoice.",
      options: [
        { t: "Log in: it's the supplier's real address" },
        { t: "Don't enter your password; call the supplier on the number on file to check", right: true },
        { t: "Forward it to colleagues so they can log in too" },
      ],
      why: "A real address can still be a hacked mailbox, and a page asking for your company password is the classic way to steal it. Confirm with the supplier by phone; a real portal would use its own account, not your company password.",
      lesson: "check-another-way",
    },
    {
      id: "genuine-supplier-change",
      source: "Procurement system",
      situation: "Procurement raises a ticket in the purchasing system: a supplier has a new bank account. Attached is a call note: Procurement phoned the supplier's known number and confirmed it, and a second approver has signed off.",
      options: [
        { t: "Refuse: bank changes are always fraud" },
        { t: "Call the supplier yourself a third time" },
        { t: "Ask for the request by email instead" },
      ],
      why: "This is what a safe bank-detail change looks like: raised in the proper system, confirmed by phone on a known number, and approved by a second person. It's genuine; go ahead.",
      lesson: "genuine-request",
    },
    {
      id: "candidate-video",
      source: "Recruitment",
      situation: "A remote candidate for an IT admin role interviews brilliantly on video, but their lip movements are slightly off, their face blurs when they turn, and they decline to turn their head when asked.",
      options: [
        { t: "Hire them: the answers were excellent" },
        { t: "Ask for an in-person or verified-ID check before any offer, and involve HR", right: true },
        { t: "Accuse them of fraud during the call" },
      ],
      why: "Fake candidates using real-time face swaps have been reported for remote IT jobs that come with system access. Odd lip sync and blurring when turning are common deepfake signs. Verify identity properly before an offer.",
      lesson: "deepfake-call",
    },
    {
      id: "reply-to",
      source: "Email",
      situation: "An email shows the sender as \"Farah (Finance Director)\" from the correct company address, asking for the staff salary file. When you hit reply, the address changes to farah.findir@gmail.com.",
      options: [
        { t: "The reply-to is a personal Gmail; don't send, and report it", right: true },
        { t: "Send it: the sender address is correct" },
        { t: "Send it to the Gmail but password-protect the file" },
      ],
      why: "Fraudsters can show a real-looking sender while setting the reply-to to their own address. A finance director wouldn't want the salary file at a Gmail account. Check the reply-to before sending anything sensitive.",
      lesson: "lookalike-sender",
    },
    {
      id: "invoice-pdf",
      source: "Accounts payable",
      situation: "An invoice arrives that looks exactly like last month's from a regular supplier, same logo and layout, but the amount is higher and the bank account differs from the one in the system.",
      options: [
        { t: "Pay it: it looks identical to last month's" },
        { t: "Pay to the account already in the system" },
        { t: "Hold it and confirm with the supplier on the number on file", right: true },
      ],
      why: "A perfect copy of a real invoice takes minutes to make with AI or any editor. The changed bank account is the sign. Paying the old account may pay for a fake invoice, so check with the supplier before paying anything.",
      lesson: "check-another-way",
    },
  ],
};

export default GAME;
