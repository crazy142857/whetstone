// Data governance: keep it, delete it, or anonymise it? Everyday retention
// calls. Made-up company; legal periods are general, not legal advice.

const GAME = {
  slug: "keep-or-delete",
  name: "Keep or Delete?",
  pillar: "governance",
  blurb:
    "Old CVs, ten years of CCTV, last decade's invoices, a departed customer who wants to be forgotten. Keep it, delete it or anonymise it, and remember the copies in backups and laptops.",
  intro:
    "Keeping data forever feels safe, but old personal data is risk with no benefit, and privacy laws like Malaysia's PDPA say not to keep it longer than its purpose needs. Deleting too early breaks tax and legal duties. Each round is a retention call. Make it the way a careful data owner would.",
  how: [
    "Each round: some data, how old it is, and why it was collected.",
    "Pick what to do with it now.",
    "100 points for the best call. The reveal explains the rule behind it. (General guidance, not legal advice.)",
  ],
  question: "What should happen to it?",
  lessons: {
    "keep-legal": {
      title: "Some records must be kept",
      summary:
        "Tax and company law set minimum periods for financial records. In Malaysia, accounting records and tax documents are generally kept for seven years. Deleting them early can cost more than keeping them.",
      defend: "Know the legal minimum for each record type, keep to it, and delete after it ends unless there's another reason to keep.",
    },
    "purpose-over": {
      title: "Delete when the purpose ends",
      summary:
        "Personal data collected for a purpose (a job application, a delivery, a one-off event) should go once that purpose is over and any legal period has passed. \"Might be useful one day\" isn't a purpose.",
      defend: "Give each type of personal data a retention period tied to its purpose, and delete on schedule.",
    },
    "anonymise-to-keep": {
      title: "Keep the insight, drop the person",
      summary:
        "Trends often need old data but not who it was about. Aggregating or properly anonymising old records keeps the history for analysis without keeping personal data.",
      defend: "At the end of the retention period, aggregate or anonymise what's needed for trends, and delete the rest.",
    },
    "legal-hold": {
      title: "A dispute pauses deletion",
      summary:
        "When a claim, investigation or lawsuit is expected, related records must be preserved even if their normal retention has passed. Deleting them then can be very serious.",
      defend: "When legal or compliance puts a hold on records, stop scheduled deletion for them until the hold is lifted.",
    },
    "every-copy": {
      title: "Deleting means every copy",
      summary:
        "Data lives in the main system, exports, spreadsheets, email attachments, test copies and backups. Deleting from the main system alone leaves most copies behind.",
      defend: "Know where copies go, avoid unnecessary ones, and include them (and backups' expiry) in deletion.",
    },
    "erasure-request": {
      title: "Respond to a request to delete",
      summary:
        "People can ask for their personal data to be deleted or to stop being used for marketing. Some data can be deleted at once; some must be kept for legal reasons but no longer used for anything else.",
      defend: "Delete what you can, keep only what the law requires (and restrict its use), and tell the person what happened.",
    },
  },
  scenarios: [
    {
      id: "old-cvs",
      source: "HR shared drive",
      situation: "A folder holds 1,400 CVs from unsuccessful applicants over six years. HR says they \"might be useful for future roles\".",
      options: [
        { t: "Keep them all: they're a talent pool" },
        { t: "Delete those past the period HR set (say a year after the role closed), unless the applicant agreed to be kept on file", right: true },
        { t: "Move them to an archive folder" },
      ],
      why: "Applicants gave their data to be considered for a specific role. Keeping it for years \"just in case\" goes beyond that. A talent pool is fine with the applicant's agreement; otherwise delete on a set schedule. Archiving is still keeping.",
      lesson: "purpose-over",
    },
    {
      id: "invoices-6y",
      source: "Finance archive",
      situation: "IT wants to free space by deleting supplier invoices older than three years.",
      options: [
        { t: "Delete them: three years is plenty" },
        { t: "Keep them for the legal period (generally seven years for accounting records in Malaysia), then delete", right: true },
        { t: "Keep them forever to be safe" },
      ],
      why: "Accounting records and tax documents have a legal minimum, generally seven years. Deleting at three years risks penalties in an audit. Forever is also wrong: after the period, they're just cost and risk.",
      lesson: "keep-legal",
    },
    {
      id: "cctv",
      source: "Warehouse security",
      situation: "CCTV footage of the warehouse is kept indefinitely on a server. It's used only to investigate incidents, which are always reported within a few days.",
      options: [
        { t: "Keep everything: footage is cheap to store" },
        { t: "Keep 30 days on a rolling basis, and save clips of reported incidents separately", right: true },
        { t: "Stop recording" },
      ],
      why: "Footage shows staff and visitors, and its purpose is incident investigation. A rolling period comfortably longer than the reporting window covers that; incident clips are kept with the case. Years of footage of everyone serves no purpose.",
      lesson: "purpose-over",
    },
    {
      id: "sales-history",
      source: "Analytics",
      situation: "Order records with customer names and addresses are past their retention period. The analytics team needs ten years of sales trends by region and product.",
      options: [
        { t: "Keep the order records for the trends" },
        { t: "Delete the orders and lose the trends" },
        { t: "Aggregate to region, product and month, then delete the customer-level records", right: true },
      ],
      why: "The trends need totals by region, product and month, not who bought. Aggregating keeps the history without any personal data, so nothing needs a reason to be kept.",
      lesson: "anonymise-to-keep",
    },
    {
      id: "legal-hold",
      source: "Email from Legal",
      situation: "A former distributor is threatening to sue over a 2019 contract. The scheduled job will delete 2019 emails and contract files next week.",
      options: [
        { t: "Let the job run: the retention period is over" },
        { t: "Pause deletion for records related to the distributor until Legal lifts the hold", right: true },
        { t: "Pause all deletion across the company" },
      ],
      why: "Once a dispute is expected, related records must be preserved. Deleting them could be seen as destroying evidence. The hold covers what's relevant; everything else follows its normal schedule.",
      lesson: "legal-hold",
    },
    {
      id: "deleted-but",
      source: "Customer request",
      situation: "A customer's records were deleted from the CRM after her request. A month later, she receives a marketing email.",
      options: [
        { t: "The email platform still had her from an old export; find and delete every copy", right: true },
        { t: "It's a coincidence; ignore it" },
        { t: "Ask her to unsubscribe" },
      ],
      why: "Deleting from the CRM left copies in the email tool (and perhaps spreadsheets and test systems). Deletion has to reach every place the data was copied, which is easier when exports are tracked.",
      lesson: "every-copy",
    },
    {
      id: "laptop-exports",
      source: "Data team habits",
      situation: "Analysts often export customer lists to their laptops for quick analysis. The CRM deletes customers after their retention period, but the exports stay.",
      options: [
        { t: "Fine: laptops are encrypted" },
        { t: "Work in shared, governed tools instead of local exports, and clear old exports regularly", right: true },
        { t: "Ban all analysis of customer data" },
      ],
      why: "Every local export is a copy that never gets the retention rules. Encryption protects against theft, not against keeping data too long. Working in governed tools keeps one copy that follows the schedule.",
      lesson: "every-copy",
    },
    {
      id: "erasure-invoices",
      source: "Customer request",
      situation: "A former customer asks for all his data to be deleted. He bought blinds two years ago and is on the newsletter list.",
      options: [
        { t: "Delete everything, including his invoices" },
        { t: "Refuse: we need his invoices" },
        { t: "Remove him from marketing and delete what you can; keep invoices for the legal period, used for nothing else", right: true },
      ],
      why: "Invoices must be kept for tax law, so they stay, restricted to that purpose. Marketing data and anything not legally required can go now. Tell him what was deleted and what is kept and why.",
      lesson: "erasure-request",
    },
    {
      id: "backups",
      source: "IT",
      situation: "A customer's data was deleted after a valid request. Nightly backups are kept for 35 days and can't be edited.",
      options: [
        { t: "Restore and edit every backup to remove her" },
        { t: "Let backups expire on their 35-day cycle, and if one is restored, delete her again before using it", right: true },
        { t: "Keep backups forever in case" },
      ],
      why: "Editing immutable backups is impractical; the accepted approach is short backup retention, no use of the backup data, and re-applying deletions after any restore. Keeping backups forever would keep everyone's deleted data forever.",
      lesson: "every-copy",
    },
    {
      id: "event-signups",
      source: "Marketing",
      situation: "Sign-up details (names, phone numbers, company) for a 2023 product launch event are still in a spreadsheet. The event is over and attendees weren't asked about future marketing.",
      options: [
        { t: "Add them to the newsletter" },
        { t: "Delete the list; keep only the attendance count if it's useful", right: true },
        { t: "Keep it for next year's event" },
      ],
      why: "The data was for running one event, which is over, and attendees didn't agree to marketing. Keep the count for reporting, delete the personal details.",
      lesson: "anonymise-to-keep",
    },
    {
      id: "payroll-old",
      source: "HR",
      situation: "Payroll records for staff who left eight years ago are still on file. No claims or disputes involve them.",
      options: [
        { t: "Delete them: the legal period has passed and nothing requires them", right: true },
        { t: "Keep them: payroll is important" },
        { t: "Anonymise names and keep salaries per person" },
      ],
      why: "Payroll records fall under the same general seven-year period. At eight years with no hold, they've done their job; keeping them only adds risk. Per-person salaries with names removed can still identify people in a small company.",
      lesson: "keep-legal",
    },
  ],
};

export default GAME;
