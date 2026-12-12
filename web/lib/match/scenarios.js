// Match the Records: a few customer records from two systems, and the
// pairs a matching tool flagged as possible duplicates. The player decides
// each pair: the same person (merge) or different people (keep apart).
// `records` are rows of `columns`; each pair names two record indexes,
// whether they are the `same` person, the lesson and `why`. Made-up
// names, and only .example email domains.

export const MR_LESSONS = {
  "mr-typo": {
    game: "match-records",
    title: "Typos and short names",
    summary:
      "The same person turns up as Jon and Jonathan, Siew Ling and Siewling, or with a letter missing. When the strong details (email, phone, date of birth) agree, a small spelling gap in the name is not a reason to keep them apart.",
    defend: "Compare names loosely (nicknames, spaces, one letter out) and let the strong details decide.",
  },
  "mr-same-name": {
    game: "match-records",
    title: "Same name, different person",
    summary:
      "Common names repeat: a city has hundreds of Muhammad Aliffs and Wei Ling Tans. A matching name with a different birth year, phone and email is a different person, and merging them mixes two people's orders, consents and complaints.",
    defend: "Never merge on name alone. Ask for at least one strong detail that agrees, and none that clearly disagrees.",
  },
  "mr-strong-key": {
    game: "match-records",
    title: "Strong details beat names",
    summary:
      "Names change (marriage, a chosen English name, a different order of family and given name) but an email, a phone number and a date of birth rarely change together. Two or more strong details agreeing usually means one person.",
    defend: "Rank the evidence: email, phone and date of birth first; name and town last.",
  },
  "mr-shared": {
    game: "match-records",
    title: "Shared contact details",
    summary:
      "Families share a home phone, a household email or an address, and a parent often signs a child up. Records that share one contact detail but differ in first name and birth year are usually two people in one household.",
    defend: "Treat a shared detail as a hint, not proof. Look for what clearly differs: a first name, a birth year, a gender field.",
  },
  "mr-format": {
    game: "match-records",
    title: "Clean up formats before comparing",
    summary:
      "+60 12-345 6789 and 0123456789 are the same number, and Aina@Mail.example is the same email as aina@mail.example. Compared as raw text they look different, and real duplicates slip through.",
    defend: "Normalise first: digits only with the country code, emails in lower case, extra spaces removed. Then compare.",
  },
  "mr-moved": {
    game: "match-records",
    title: "People move",
    summary:
      "A new postcode or town doesn't make a new person. Addresses are the weakest detail: people move, use a work address or a parent's. When email, phone or birth date agree, a different address is just an older record.",
    defend: "Keep the newest address when merging, and never treat a different address alone as proof of two people.",
  },
};

const S = (id, source, columns, records, pairs, lesson) => ({ id, source, columns, records, pairs, lesson });

export const SCENARIOS = [
  S(
    "loyalty-two-shops",
    "Loyalty sign-ups from two shops",
    ["Name", "Email", "Phone", "Born"],
    [
      ["Jonathan Lim", "jlim88@mail.example", "012-345 6789", "1988"],
      ["Jon Lim", "jlim88@mail.example", "012-345 6789", "1988"],
      ["Jonathan Lim", "jonathan.lim@post.example", "017-220 4410", "1971"],
      ["Siew Ling Tan", "siewling.t@mail.example", "016-781 0032", "1994"],
      ["Siewling Tan", "siewling.t@mail.example", "016-781 0032", "1994"],
    ],
    [
      { a: 0, b: 1, same: true, lesson: "mr-typo", why: "Jon is short for Jonathan, and the email, phone and birth year all agree." },
      { a: 0, b: 2, same: false, lesson: "mr-same-name", why: "Same full name, but a different email, phone and birth year (1988 against 1971). Two different men." },
      { a: 3, b: 4, same: true, lesson: "mr-typo", why: "Only the space in the name differs; email, phone and birth year agree." },
    ],
    "mr-typo",
  ),
  S(
    "clinic-bookings",
    "Patients in two clinic booking systems",
    ["Name", "Phone", "Born", "Postcode"],
    [
      ["Muhammad Aliff bin Rosli", "+60 13-552 1180", "12/03/1990", "40150"],
      ["Muhammad Aliff Rosli", "0135521180", "12/03/1990", "47301"],
      ["Muhammad Aliff bin Rosli", "019-664 2091", "04/11/1986", "40150"],
      ["Priya Nair", "012-908 1123", "22/07/1979", "50480"],
      ["Priya Nair", "012-908 1123", "22/07/2006", "50480"],
    ],
    [
      { a: 0, b: 1, same: true, lesson: "mr-format", why: "+60 13-552 1180 and 0135521180 are the same number once the format is cleaned, and the date of birth matches. The new postcode is just a move." },
      { a: 0, b: 2, same: false, lesson: "mr-same-name", why: "Same name and postcode, but a different phone and a different date of birth. A common name in the same area is still two patients." },
      { a: 3, b: 4, same: false, lesson: "mr-shared", why: "Same phone and address, but born 1979 and 2006: a mother and the daughter she named after herself, or registered with the family number." },
    ],
    "mr-same-name",
  ),
  S(
    "newsletter-crm",
    "Newsletter list against the sales CRM",
    ["Name", "Email", "Company", "Town"],
    [
      ["Aina Zulkifli", "Aina.Z@Corp.example", "Kirana Foods", "Shah Alam"],
      ["aina zulkifli", "aina.z@corp.example", "Kirana Foods Sdn Bhd", "Shah Alam"],
      ["Aina Zulkifli", "aina@kopi.example", "Kopi Lane", "Ipoh"],
      ["Daniel Wong", "daniel.wong@kirana.example", "Kirana Foods", "Shah Alam"],
      ["Danielle Wong", "danielle.w@kirana.example", "Kirana Foods", "Shah Alam"],
    ],
    [
      { a: 0, b: 1, same: true, lesson: "mr-format", why: "The emails differ only in capital letters, which email ignores. Same person typed in two styles." },
      { a: 0, b: 2, same: false, lesson: "mr-same-name", why: "Same name, but a different email, company and town. Nothing strong agrees, so keep them apart." },
      { a: 3, b: 4, same: false, lesson: "mr-shared", why: "Same company and town, and names one letter apart, but two different work emails. Colleagues, not one person." },
    ],
    "mr-format",
  ),
  S(
    "married-name",
    "Members of a gym chain, old and new system",
    ["Name", "Email", "Phone", "Born"],
    [
      ["Sarah Chong", "sarahc.runs@mail.example", "011-2345 9087", "1992"],
      ["Sarah Lee", "sarahc.runs@mail.example", "011-2345 9087", "1992"],
      ["Sarah Lee", "slee.design@mail.example", "014-321 7766", "1985"],
      ["Rajesh Kumar", "rk.fit@mail.example", "012-660 5500", "1983"],
      ["Kumar Rajesh", "rk.fit@mail.example", "012-660 5500", "1983"],
    ],
    [
      { a: 0, b: 1, same: true, lesson: "mr-strong-key", why: "The surname changed (Chong to Lee, likely marriage) but the email, phone and birth year all agree. One member." },
      { a: 1, b: 2, same: false, lesson: "mr-same-name", why: "Same name now, but a different email, phone and birth year. The other Sarah Lee is someone else." },
      { a: 3, b: 4, same: true, lesson: "mr-strong-key", why: "Given and family name in a different order, with the same email, phone and birth year." },
    ],
    "mr-strong-key",
  ),
  S(
    "family-email",
    "Online shop accounts",
    ["Name", "Email", "Phone", "Born"],
    [
      ["Hafiz Osman", "osmanfamily@mail.example", "03-7781 2200", "1975"],
      ["Nurul Osman", "osmanfamily@mail.example", "03-7781 2200", "1978"],
      ["Adam Osman", "osmanfamily@mail.example", "03-7781 2200", "2009"],
      ["Hafiz Osman", "hafiz.osman@work.example", "03-7781 2200", "1975"],
    ],
    [
      { a: 0, b: 1, same: false, lesson: "mr-shared", why: "A shared household email and home phone, but a different first name and birth year. Husband and wife." },
      { a: 0, b: 2, same: false, lesson: "mr-shared", why: "Born 2009: a child using the family email. Merging would put a teenager's orders on a parent's account." },
      { a: 0, b: 3, same: true, lesson: "mr-strong-key", why: "Same full name, birth year and home phone; the second time he used his work email. Three details agree and nothing disagrees." },
    ],
    "mr-shared",
  ),
  S(
    "moved-house",
    "Insurance policy holders",
    ["Name", "Email", "Born", "Postcode"],
    [
      ["Lim Wei Jie", "weijie.lim@mail.example", "05/09/1987", "11900"],
      ["Lim Wei Jie", "weijie.lim@mail.example", "05/09/1987", "81300"],
      ["Lim Wei Jie", "wj.lim@post.example", "17/01/1995", "11900"],
      ["Kavitha Raman", "kavi.r@mail.example", "30/06/1990", "53100"],
      ["Kavitha Ramans", "kavi.r@mail.example", "30/06/1990", "53100"],
    ],
    [
      { a: 0, b: 1, same: true, lesson: "mr-moved", why: "Same email and date of birth; only the postcode changed, from Penang to Johor. He moved." },
      { a: 0, b: 2, same: false, lesson: "mr-same-name", why: "Same name and postcode, but a different email and a date of birth eight years apart." },
      { a: 3, b: 4, same: true, lesson: "mr-typo", why: "One extra letter at the end of the surname, with everything else the same." },
    ],
    "mr-moved",
  ),
  S(
    "suppliers-contacts",
    "Supplier contacts from purchasing and finance",
    ["Name", "Email", "Phone", "Company"],
    [
      ["Ng Mei Fong", "meifong@harbour.example", "+60 4-226 1100", "Harbour Packaging"],
      ["Mei Fong Ng", "MeiFong@Harbour.example", "042261100", "Harbour Packaging Sdn Bhd"],
      ["Ng Mei Fong", "accounts@harbour.example", "+60 4-226 1100", "Harbour Packaging"],
      ["Ng Mei Fong", "mf.ng@delta.example", "03-5512 0909", "Delta Print"],
    ],
    [
      { a: 0, b: 1, same: true, lesson: "mr-format", why: "Name order, capital letters in the email and the phone format differ; cleaned up, every detail agrees." },
      { a: 0, b: 2, same: false, lesson: "mr-shared", why: "accounts@ is a shared team inbox and the phone is the office line. The record is really for the accounts team, not Ms Ng: merge it and her name ends up on every invoice query." },
      { a: 0, b: 3, same: false, lesson: "mr-same-name", why: "Same name, but a different company, email and phone: another Ng Mei Fong at a different supplier." },
    ],
    "mr-shared",
  ),
  S(
    "event-signups",
    "Sign-ups for three company events",
    ["Name", "Email", "Phone", "Born"],
    [
      ["Farah Hassan", "farah.h@mail.example", "017-450 2231", "1996"],
      ["Farah Hasan", "farah.h@mail.example", "017-450 2231", "1996"],
      ["Farah Hassan", "farahhassan@post.example", "019-873 0012", "1996"],
      ["Chris Teoh", "chris.teoh@mail.example", "012-777 3410", "1989"],
      ["Christopher Teoh", "c.teoh@post.example", "012-777 3410", "1989"],
    ],
    [
      { a: 0, b: 1, same: true, lesson: "mr-typo", why: "Hassan and Hasan are spellings of one name, and the email, phone and birth year agree." },
      { a: 0, b: 2, same: false, lesson: "mr-same-name", why: "Same name and birth year, but a different email and phone. A name and a year shared by thousands isn't enough to merge." },
      { a: 3, b: 4, same: true, lesson: "mr-strong-key", why: "Chris is short for Christopher, and the phone and birth year agree; a second email is common." },
    ],
    "mr-same-name",
  ),
];
