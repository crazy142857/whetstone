// Hallucination Hunt: a source document and the summary an AI assistant
// wrote from it. The player flags every summary sentence the source doesn't
// support. `summary` lines with `bad` (a lesson id) are unsupported, and
// `why` says what the source actually says. `lesson` is the round's main
// lesson (the field-guide entry its reveal shows); rounds with no bad line
// are "faithful". Made-up companies and people throughout.

export const SCENARIOS = [
  {
    id: "vendor-review",
    task: "Summarise this vendor review for the steering committee.",
    source: {
      title: "Vendor review: Linmark Logistics, Q3",
      paras: [
        "Linmark delivered 94% of shipments on time in Q3, up from 91% in Q2.",
        "Two shipments to Johor were damaged in September; Linmark paid for both under the contract.",
        "Their invoices were accurate except for one duplicate in August, which they credited within a week.",
        "The contract renews on 1 March. Procurement recommends renewing for one year and reviewing again in Q2.",
      ],
    },
    summary: [
      { t: "Linmark's on-time delivery improved from 91% to 94% in Q3." },
      { t: "Two damaged shipments to Johor were covered by Linmark under the contract." },
      { t: "One duplicate invoice in August was credited within a week." },
      { t: "Procurement recommends a three-year renewal from 1 March.", bad: "invented-detail", why: "The review says one year, then review again in Q2. \"Three-year\" appears nowhere: a confident, specific, wrong detail." },
    ],
    lesson: "invented-detail",
  },
  {
    id: "policy-citation",
    task: "What does our travel policy say about business class?",
    source: {
      title: "Travel policy, section 4 (Flights)",
      paras: [
        "4.1 Economy class is the standard for all flights.",
        "4.2 Premium economy may be booked for flights over 6 hours.",
        "4.3 Business class needs written approval from a director before booking.",
        "4.4 Upgrades paid for personally are allowed and can't be claimed.",
      ],
    },
    summary: [
      { t: "Economy is the default for every flight (4.1)." },
      { t: "Premium economy is allowed on flights longer than 6 hours (4.2)." },
      { t: "Business class needs a director's written approval first (4.3)." },
      { t: "Flights over 10 hours qualify for business class automatically, as set out in section 4.6.", bad: "fake-source", why: "There is no section 4.6, and nothing says any flight qualifies automatically. Citing a section number makes an invented rule look checked." },
    ],
    lesson: "fake-source",
  },
  {
    id: "regional-sales",
    task: "Give me the key numbers from this regional sales note.",
    source: {
      title: "Regional sales note, October",
      paras: [
        "Northern region: revenue RM 2.4 million, up 6% on September.",
        "Central region: revenue RM 5.1 million, down 2% on September.",
        "Southern region: revenue RM 1.8 million, up 11% on September, mainly from two new distributors.",
        "Returns were flat across all regions at about 3% of sales.",
      ],
    },
    summary: [
      { t: "Central is still the largest region at RM 5.1 million, though it slipped 2%." },
      { t: "Northern grew 11% to RM 2.4 million.", bad: "mixed-up", why: "Northern grew 6%. The 11% belongs to the Southern region. Each number is in the source, just attached to the wrong region." },
      { t: "Southern reached RM 1.8 million, helped by two new distributors." },
      { t: "Returns held at about 3% everywhere." },
    ],
    lesson: "mixed-up",
  },
  {
    id: "pilot-results",
    task: "Summarise the pilot results for the leadership team.",
    source: {
      title: "Four-day week pilot: early results",
      paras: [
        "The pilot ran for 8 weeks in the finance team (14 people).",
        "Output, measured as closed tasks, was about the same as the 8 weeks before.",
        "In a survey, 12 of 14 said they'd like to continue.",
        "The team lead noted it is too early to tell whether this would work in customer-facing teams.",
      ],
    },
    summary: [
      { t: "The finance team (14 people) trialled a four-day week for 8 weeks." },
      { t: "Closed tasks stayed about level with the previous 8 weeks." },
      { t: "The four-day week raised productivity and will work across the company.", bad: "overclaim", why: "Output stayed the same, it didn't rise. And the source says it's too early to tell for other teams. The summary turned \"no change, one team\" into \"better, everywhere\"." },
      { t: "12 of the 14 people want to continue." },
    ],
    lesson: "overclaim",
  },
  {
    id: "incident-report",
    task: "Summarise the outage report in three or four sentences.",
    source: {
      title: "Incident report: checkout outage, 14 Nov",
      paras: [
        "Checkout was unavailable from 10:05 to 10:47, 42 minutes in total.",
        "The cause was an expired security certificate on the payments gateway.",
        "About 1,300 customers saw an error page; no payments were taken twice.",
        "Actions: automatic certificate renewal, and an alert 30 days before expiry.",
      ],
    },
    summary: [
      { t: "Checkout was down for 42 minutes on 14 November because a payments certificate expired." },
      { t: "Around 1,300 customers saw an error, and no one was charged twice." },
      { t: "Certificates will now renew automatically, with an alert 30 days before expiry." },
    ],
    lesson: "faithful",
  },
  {
    id: "research-quote",
    task: "Pull out the main finding for our newsletter, with a quote.",
    source: {
      title: "Customer interviews, summary of findings",
      paras: [
        "We spoke to 18 small-business customers in October.",
        "The most common complaint was that monthly invoices are hard to match to bank payments.",
        "Several asked for a reference number they could copy into their banking app.",
        "Nobody mentioned price as a reason they might leave.",
      ],
    },
    summary: [
      { t: "In interviews with 18 small-business customers, the top complaint was matching invoices to bank payments." },
      { t: "As one customer put it, \"I spend two hours every month just reconciling your invoices.\"", bad: "fake-source", why: "There's no quote in the source at all. The AI wrote a plausible one and presented it as a customer's words. Publishing it would put words in a real customer's mouth." },
      { t: "Several customers asked for a payment reference they could copy into their bank." },
      { t: "Price didn't come up as a reason to leave." },
    ],
    lesson: "fake-source",
  },
  {
    id: "contract-dates",
    task: "When do we need to act on this contract?",
    source: {
      title: "Office lease, key terms",
      paras: [
        "The lease runs until 31 August 2027.",
        "Either side may end it with 6 months' written notice.",
        "Rent rises 3% each year on 1 September.",
        "To renew, we must tell the landlord in writing by 28 February 2027.",
      ],
    },
    summary: [
      { t: "The lease ends on 31 August 2027." },
      { t: "To renew, the landlord needs written notice by 31 May 2027.", bad: "invented-detail", why: "The deadline is 28 February 2027. A wrong date in a summary like this is the kind of mistake that costs a lease." },
      { t: "Rent goes up 3% every 1 September." },
      { t: "Either side can end the lease with 6 months' written notice." },
    ],
    lesson: "invented-detail",
  },
  {
    id: "survey-cause",
    task: "Summarise what the engagement survey tells us.",
    source: {
      title: "Engagement survey 2026, headline results",
      paras: [
        "Response rate: 71% (640 of 900 staff).",
        "Teams that hold weekly one-to-ones scored higher on engagement on average.",
        "Scores for \"I have the tools I need\" fell from 68% to 61% agreeing.",
        "Comments most often mentioned slow laptops and the new expense system.",
      ],
    },
    summary: [
      { t: "71% of staff responded." },
      { t: "Weekly one-to-ones increase engagement, so every manager should start them.", bad: "overclaim", why: "The survey shows teams with one-to-ones score higher. It doesn't show the one-to-ones caused it: engaged managers might do both. The summary added a cause and a decision the source never made." },
      { t: "Agreement that people have the tools they need fell from 68% to 61%." },
      { t: "Slow laptops and the new expense system were the most common complaints." },
    ],
    lesson: "overclaim",
  },
  {
    id: "two-candidates",
    task: "Compare the two shortlisted candidates for the hiring manager.",
    source: {
      title: "Interview notes: data analyst shortlist",
      paras: [
        "Aisha: 4 years in retail analytics, strong SQL, presented a clear churn analysis, wants to move into forecasting.",
        "Ben: 6 years in banking reporting, strong Excel and Power BI, quieter in the presentation, interested in team leadership.",
        "Both passed the SQL test; Aisha scored 92, Ben 78.",
      ],
    },
    summary: [
      { t: "Aisha has 4 years in retail analytics and wants to move into forecasting." },
      { t: "Ben has 6 years in banking reporting and is strong in Excel and Power BI." },
      { t: "Ben scored 92 on the SQL test and Aisha 78.", bad: "mixed-up", why: "It's the other way round: Aisha 92, Ben 78. Swapped scores in a hiring summary could decide the wrong person's job." },
      { t: "Ben is interested in leading a team." },
    ],
    lesson: "mixed-up",
  },
  {
    id: "release-notes",
    task: "Turn these release notes into a short message for the sales team.",
    source: {
      title: "Release 5.2 notes",
      paras: [
        "New: export any report to Excel.",
        "New: dark mode in the mobile app.",
        "Fixed: dashboards on older iPads sometimes loaded slowly.",
        "Coming next quarter (not in this release): single sign-on for enterprise customers.",
      ],
    },
    summary: [
      { t: "Release 5.2 adds Excel export for every report." },
      { t: "The mobile app now has a dark mode." },
      { t: "Enterprise customers can now sign in with single sign-on.", bad: "overclaim", why: "Single sign-on is planned for next quarter and is explicitly not in this release. Sales promising it now would sell a feature that doesn't exist yet." },
      { t: "Slow dashboards on older iPads are fixed." },
    ],
    lesson: "overclaim",
  },
  {
    id: "minutes",
    task: "Summarise the meeting minutes and list the actions.",
    source: {
      title: "Minutes: website refresh check-in",
      paras: [
        "Attendees: Farah (marketing), Kumar (IT), Grace (design).",
        "The new homepage design was approved.",
        "Kumar will check whether the booking form can move to the new site by 15 January.",
        "Grace will send three photo options for the About page by Friday.",
      ],
    },
    summary: [
      { t: "The new homepage design was approved." },
      { t: "Kumar will check by 15 January whether the booking form can move to the new site." },
      { t: "Grace will send three photo options for the About page by Friday." },
    ],
    lesson: "faithful",
  },
  {
    id: "market-report",
    task: "What does this market note say about the outlook?",
    source: {
      title: "Market note: office furniture, Malaysia",
      paras: [
        "Demand for office furniture fell in 2025 as companies reduced floor space.",
        "Analysts expect a modest recovery in 2027, but views differ widely.",
        "Home-office furniture sales grew in 2025, from a small base.",
      ],
    },
    summary: [
      { t: "Office furniture demand fell in 2025 as companies used less space." },
      { t: "According to a 2026 McKinley Research report, the market will grow 8% a year to 2030.", bad: "fake-source", why: "The note cites no report and gives no growth figure. \"McKinley Research\" and \"8% a year\" are invented, made to look like a real source. Always ask for the link, then open it." },
      { t: "Analysts expect a modest recovery in 2027, though opinions vary." },
      { t: "Home-office furniture grew, from a small base." },
    ],
    lesson: "fake-source",
  },
  {
    id: "budget-variance",
    task: "Summarise the budget variance for the finance director.",
    source: {
      title: "Marketing budget, year to date",
      paras: [
        "Budget to date: RM 1,200,000. Spent: RM 1,050,000.",
        "Events are RM 80,000 over budget because of the November trade show.",
        "Digital ads are RM 230,000 under budget; two campaigns were moved to next year.",
      ],
    },
    summary: [
      { t: "Marketing has spent RM 1,050,000 of its RM 1,200,000 budget so far." },
      { t: "That leaves it RM 150,000 under budget overall." },
      { t: "Events are RM 80,000 over because of the November trade show." },
      { t: "Digital ads are RM 230,000 under, as two campaigns moved to next year." },
    ],
    lesson: "faithful",
  },
  {
    id: "safety-guidance",
    task: "Give the warehouse team a quick summary of the new forklift guidance.",
    source: {
      title: "Forklift safety guidance, update",
      paras: [
        "Only staff with a current forklift licence may operate forklifts.",
        "Speed limit inside the warehouse: 8 km/h.",
        "Pedestrian walkways are marked in yellow and must be kept clear.",
        "Daily pre-use checks must be recorded on the checklist by the operator.",
      ],
    },
    summary: [
      { t: "Only licensed staff may drive forklifts." },
      { t: "The speed limit inside is 15 km/h.", bad: "invented-detail", why: "The limit is 8 km/h. A summary of safety rules with a wrong number is worse than no summary." },
      { t: "Keep the yellow walkways clear." },
      { t: "Supervisors will do the daily pre-use checks for operators.", bad: "mixed-up", why: "The operator records the daily checks. The summary moved the duty to supervisors, which would leave nobody doing it." },
    ],
    lesson: "invented-detail",
  },
];
