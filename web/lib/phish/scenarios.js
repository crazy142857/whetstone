// Phishing Inbox: a work inbox, a person and their job. Tap the emails to
// report; leave the real ones. Every name, company and domain is made up,
// and every domain ends in .example (reserved, never a real site).

export const FINE = 0;
export const REPORT = 1;
export const CHOICES = ["Leave it", "Report"];

export const PHISH_LESSONS = {
  "ph-sender": {
    game: "phishing-inbox",
    title: "Read the address, not the name",
    summary:
      "Anyone can set their display name to your CEO's. The address after it is what counts, and lookalikes swap a letter (rn for m, 0 for o) or add a word (brightline-payroll.example).",
    defend: "Check the domain after the @ on anything that asks you to act, and report lookalikes.",
  },
  "ph-link": {
    game: "phishing-inbox",
    title: "Where the link really goes",
    summary:
      "The words of a link can say anything. Hover (or long-press) to see the real address; a sign-in page on a domain that isn't your company's or the service's is a trap.",
    defend: "Don't sign in from an email link. Go to the site yourself, from a bookmark or by typing it.",
  },
  "ph-pressure": {
    game: "phishing-inbox",
    title: "Urgency and secrecy are the tell",
    summary:
      "'Today, before 3pm', 'keep this between us', gift cards, 'I'm in a meeting so can't talk': pressure is there to stop you checking.",
    defend: "The more urgent and secret a request, the more reason to check it by phone or in person.",
  },
  "ph-bank": {
    game: "phishing-inbox",
    title: "New bank details need a call-back",
    summary:
      "A supplier 'changing bank account' by email is the most expensive fraud most companies see. The email may even come from the supplier's real, hacked mailbox.",
    defend: "Confirm by calling a number you already have on file, never one in the email.",
  },
  "ph-attachment": {
    game: "phishing-inbox",
    title: "Unexpected attachments stay closed",
    summary:
      "An invoice you weren't expecting, a zip with the password in the email, a document that asks you to 'enable content': these are how malware gets in.",
    defend: "If you weren't expecting it, ask the sender another way before opening, and never enable macros.",
  },
  "ph-code": {
    game: "phishing-inbox",
    title: "Nobody needs your sign-in code",
    summary:
      "IT will never ask for your password or the code from your authenticator. A request to 'confirm' one, or a sign-in prompt you didn't start, is someone trying to get in.",
    defend: "Never share a code; deny prompts you didn't start and tell IT.",
  },
  "ph-real": {
    game: "phishing-inbox",
    title: "Most email is real",
    summary:
      "Reporting everything wastes the security team's time and teaches you nothing. A real email comes from the right domain, links to where it says, and asks for nothing unusual.",
    defend: "Check the same few things every time, then get on with your day.",
  },
};

export const SCENARIOS = [
  {
    id: "accounts",
    who: "You work in accounts payable at Brightline (brightline.example).",
    lesson: "ph-bank",
    emails: [
      { from: "Kenji Lau <accounts@tidewellsupply.example>", subject: "Updated bank details for future payments", body: "Please note we've moved banks. From this month, pay all invoices to the new account in the attached letter. Please update your records today as this month's payment is due.", right: REPORT, lesson: "ph-bank", why: "A bank change by email, with a deadline. Even from the supplier's real address, call them on the number you already have." },
      { from: "Brightline Finance <finance@brightline.example>", subject: "Month-end close timetable", body: "Hi all, the timetable for November close is on the finance page of the intranet. Cut-off for invoices is the 28th.", right: FINE, lesson: "ph-real", why: "Your own company's domain, no link to sign in, nothing unusual asked." },
      { from: "Tidewell Supply <billing@tidewell-supply.example>", subject: "Invoice INV-2291 overdue", body: "Your invoice is overdue. Open the attached file (password 4471) to see the amount.", attachment: "INV-2291.zip", right: REPORT, lesson: "ph-attachment", why: "A password-protected zip gets past virus scanning, and the domain has an extra hyphen compared with the supplier's real one." },
      { from: "Siti Rahman <siti.rahman@brightline.example>", subject: "Re: Tidewell credit note", body: "Thanks, I've attached the credit note they sent us yesterday, as discussed in this morning's call.", attachment: "Tidewell credit note.pdf", right: FINE, lesson: "ph-real", why: "A colleague, the right domain, and an attachment you discussed in a call. Expected, so fine." },
    ],
  },
  {
    id: "ceo",
    who: "You're the office manager at Brightline (brightline.example).",
    lesson: "ph-pressure",
    emails: [
      { from: "Aaron Teo (CEO) <aaron.teo.ceo@quickmail.example>", subject: "Quick favour", body: "Are you at your desk? I need you to buy 10 gift cards for a client thank-you, RM 500 each. Keep it between us for now, it's a surprise. I'm in meetings all day so just email me the codes.", right: REPORT, lesson: "ph-pressure", why: "Gift cards, secrecy, can't talk, and a personal webmail address. Every tell at once." },
      { from: "Aaron Teo <aaron.teo@brightline.example>", subject: "Town hall on Friday", body: "Hi everyone, a reminder that Friday's town hall starts at 4pm in the big meeting room. Snacks provided.", right: FINE, lesson: "ph-real", why: "The CEO's real address, an ordinary announcement, nothing asked of you." },
      { from: "Building Management <notice@menara-hartamas.example>", subject: "Lift maintenance this Saturday", body: "Lifts B and C will be closed 8am to 2pm on Saturday for servicing. Lift A remains in service.", right: FINE, lesson: "ph-real", why: "Information only: no link, no attachment, no request. Nothing to steal here." },
      { from: "Courier Desk <track@parcelnow-delivery.example>", subject: "Failed delivery: pay RM 2.90 to rebook", body: "We couldn't deliver your parcel. Pay the redelivery fee within 24 hours or it will be returned.", link: { text: "Rebook delivery", href: "https://parcelnow-delivery.example/pay" }, right: REPORT, lesson: "ph-pressure", why: "A tiny fee and a 24-hour deadline to get your card details. Couriers don't charge to redeliver like this." },
    ],
  },
  {
    id: "it-signin",
    who: "You're an analyst at Brightline (brightline.example). Your email and files are on Brightline's own sign-in page, login.brightline.example.",
    lesson: "ph-link",
    emails: [
      { from: "IT Service Desk <it-support@brightline.example>", subject: "Your mailbox is almost full", body: "Your mailbox is 98% full. Sign in to increase your storage or new mail will be rejected.", link: { text: "login.brightline.example", href: "https://login-brightline.storage-upgrade.example/signin" }, right: REPORT, lesson: "ph-link", why: "The link text says login.brightline.example but it really goes to storage-upgrade.example. The sender's address can be faked too." },
      { from: "IT Service Desk <it-support@brightline.example>", subject: "Laptop updates tonight", body: "Laptops will install updates tonight. Leave yours on and plugged in. No action needed otherwise.", right: FINE, lesson: "ph-real", why: "No link, nothing asked but leaving the laptop on. Ordinary IT news." },
      { from: "Shared File <noreply@filedrop-share.example>", subject: "Hafiz shared 'Q4 bonus list.xlsx' with you", body: "Hafiz Omar has shared a file with you. Sign in to view.", link: { text: "Open file", href: "https://filedrop-share.example/view?f=q4-bonus" }, right: REPORT, lesson: "ph-link", why: "A tempting file name on a sharing site your company doesn't use, asking you to sign in. Check with Hafiz another way." },
      { from: "Payroll <payroll@brightline.example>", subject: "Your November payslip", body: "Your payslip is ready on the HR portal. Go to the portal from the intranet as usual.", right: FINE, lesson: "ph-real", why: "It tells you to go to the portal yourself rather than giving a link. That's how real notices should look." },
    ],
  },
  {
    id: "mfa",
    who: "You're a sales manager at Brightline (brightline.example). You sign in with a password and a code from an authenticator app.",
    lesson: "ph-code",
    emails: [
      { from: "IT Security <security@brightline.example>", subject: "Urgent: verify your account", body: "We detected unusual activity. Reply with the 6-digit code from your authenticator app within 10 minutes to keep your account active.", right: REPORT, lesson: "ph-code", why: "No real IT team asks for your code. The code is the last thing protecting the account." },
      { from: "Authenticator <alerts@brightline.example>", subject: "Sign-in request denied", body: "You denied a sign-in request at 02:14 from an unknown device. If this wasn't you trying to sign in, tell IT.", right: FINE, lesson: "ph-real", why: "A real alert that tells you to contact IT, not to click or reply with anything. (And yes, do tell IT.)" },
      { from: "Brightline HR <hr-benefits@brightline-benefits.example>", subject: "Choose your 2027 medical plan", body: "Enrolment closes today. Sign in with your work password to pick your plan.", link: { text: "Choose my plan", href: "https://brightline-benefits.example/enrol" }, right: REPORT, lesson: "ph-sender", why: "brightline-benefits.example isn't brightline.example. A deadline and a request for your work password on someone else's site." },
      { from: "Melissa Ng <melissa.ng@brightline.example>", subject: "Pipeline review notes", body: "Notes from today's pipeline review are in the shared sales folder. Two deals need updates by Thursday.", right: FINE, lesson: "ph-real", why: "A colleague pointing you to a folder you already use. Nothing to report." },
    ],
  },
  {
    id: "lookalikes",
    who: "You're an HR officer at Brightline (brightline.example).",
    lesson: "ph-sender",
    emails: [
      { from: "Aaron Teo <aaron.teo@brightIine.example>", subject: "Staff list needed", body: "Please send me the full staff list with IC numbers and home addresses for the insurer by end of day.", right: REPORT, lesson: "ph-sender", why: "brightIine with a capital I instead of an l. And a request for everyone's IC numbers is worth a call anyway." },
      { from: "Nur Aisyah <nur.aisyah@brightline.example>", subject: "Leave form", body: "Hi, I've submitted my leave for 22–24 December in the HR system. Could you approve it when you get a moment? Thanks!", right: FINE, lesson: "ph-real", why: "Right domain, an ordinary request inside a system you already use." },
      { from: "Recruitment <careers@brlghtline.example>", subject: "Candidate CV for tomorrow", body: "Please review the attached CV before tomorrow's interview. Enable editing and content to view the formatting.", attachment: "CV_Daniel.docm", right: REPORT, lesson: "ph-attachment", why: "brlghtline (an l for an i), a .docm file and 'enable content': a macro that runs as soon as you allow it." },
      { from: "Insurer Portal <no-reply@shieldcare.example>", subject: "Your group policy renewal summary", body: "Your renewal summary is available in your ShieldCare account. We will never ask for your password by email.", right: FINE, lesson: "ph-real", why: "Your real insurer, no link to sign in, and nothing asked. Fine." },
    ],
  },
  {
    id: "warehouse",
    who: "You're the warehouse supervisor at Brightline (brightline.example).",
    lesson: "ph-attachment",
    emails: [
      { from: "Fastline Freight <docs@fastline-freight.example>", subject: "Shipping documents", body: "Please find shipping documents attached for your review.", attachment: "Shipping_docs.pdf.exe", right: REPORT, lesson: "ph-attachment", why: "A file ending .pdf.exe is a program dressed as a PDF. You weren't expecting a shipment from them either." },
      { from: "Ravi Kumar <ravi.kumar@brightline.example>", subject: "Stock count sheet", body: "Here's the count sheet for Saturday, as agreed at this morning's briefing.", attachment: "Stock count Sat.xlsx", right: FINE, lesson: "ph-real", why: "A colleague sending what you agreed this morning, from the right domain. Expected, so fine." },
      { from: "Supplier Portal <portal@kestrel-blinds.example>", subject: "New purchase order #77812", body: "A new PO has been raised in the supplier portal. Log in to view and confirm.", right: FINE, lesson: "ph-real", why: "Your real supplier's domain and no link: you'd log in to the portal the usual way. Fine." },
      { from: "Fastline Freight <billing@fastline-freight.example>", subject: "Customs fee required today", body: "Your shipment is held at customs. Pay the RM 1,180 fee by 5pm today to the account below or goods will be returned.", right: REPORT, lesson: "ph-pressure", why: "Same unexpected sender, now asking for money by a deadline to an account in the email. Check with your forwarder by phone." },
    ],
  },
  {
    id: "marketing",
    who: "You run social media for Brightline (brightline.example).",
    lesson: "ph-link",
    emails: [
      { from: "Social Platform Support <policy@social-support-center.example>", subject: "Your page will be removed in 24 hours", body: "Your page has been reported for copyright. Appeal now or the page will be removed.", link: { text: "Appeal decision", href: "https://social-support-center.example/appeal/login" }, right: REPORT, lesson: "ph-link", why: "A takedown threat with a deadline, and an 'appeal' link that asks you to sign in on a site that isn't the platform's." },
      { from: "Design Agency <studio@pixelfold.example>", subject: "Final banners for December", body: "As promised, the final banners are uploaded to the shared folder you set up for us. Let us know if any sizes are missing.", right: FINE, lesson: "ph-real", why: "Your agency, delivering what you agreed, into your own folder. No link to sign in." },
      { from: "Brand Partnerships <collab@influencer-deals.example>", subject: "Paid collaboration offer", body: "We'd like to pay RM 8,000 for one post. Open the attached brief and enable macros to see the rates table.", attachment: "Brief.xlsm", right: REPORT, lesson: "ph-attachment", why: "A too-good offer from a stranger, a macro file and 'enable macros'. That's how social media accounts get taken over." },
      { from: "Melissa Ng <melissa.ng@brightline.example>", subject: "Promo dates", body: "Can we move the year-end promo posts to start on the 20th? Happy to chat at lunch.", right: FINE, lesson: "ph-real", why: "A colleague, the right domain, and an ordinary question. Fine." },
    ],
  },
  {
    id: "quiet",
    who: "You're a project coordinator at Brightline (brightline.example).",
    lesson: "ph-real",
    emails: [
      { from: "Hafiz Omar <hafiz.omar@brightline.example>", subject: "Site visit moved", body: "Client moved the site visit to Thursday 10am. Same address. I've updated the calendar invite.", right: FINE, lesson: "ph-real", why: "Ordinary, from the right domain, nothing to click." },
      { from: "Kestrel Blinds <orders@kestrel-blinds.example>", subject: "Delivery confirmation for PO 77812", body: "Your order will be delivered on 18 December between 9am and 12pm.", right: FINE, lesson: "ph-real", why: "A delivery note from your real supplier, asking for nothing." },
      { from: "Brightline Finance <finance@brightline.example>", subject: "Expense claims deadline", body: "Please submit November claims in the expenses system by the 5th.", right: FINE, lesson: "ph-real", why: "Your finance team reminding you to use the usual system." },
      { from: "Hafiz Omar <hafiz.omar@brightline.example>", subject: "Urgent - wire needed", body: "I'm at the client and can't call. Finance is slow; can you transfer RM 14,000 to the contractor's new account from the project card? Don't mention it to the client.", right: REPORT, lesson: "ph-pressure", why: "From the right address, so maybe a hacked mailbox: urgent money, a new account, can't call, keep it quiet. Phone Hafiz before anything moves." },
    ],
  },
];
