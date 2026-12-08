// Data analytics: judging A/B test results. Each round is a test readout;
// some hold up and should ship. Numbers are worked in the reveal.

const GAME = {
  slug: "ab-test",
  name: "A/B Test Judge",
  pillar: "analytics",
  blurb:
    "The new checkout won by 12%. Or did it? Peeking, tiny samples, twenty metrics, a novelty bump, a broken split. Rule on each test readout, and ship the ones that hold.",
  intro:
    "A/B tests are the most reliable way to learn what works, and the easiest to fool yourself with. Stopping when the numbers look good, testing twenty things at once or ignoring an uneven split all produce wins that vanish. Each round is a test readout. Ship it, or say what's wrong.",
  how: [
    "Each round: an experiment, its result and someone's proposed decision.",
    "Pick the problem that makes the result unreliable, or ship it if it holds.",
    "100 points for the right ruling. Some tests really did win.",
  ],
  question: "What's your ruling?",
  noneLabel: "It holds up: ship it",
  lessons: {
    peeking: {
      title: "Don't stop when it looks good",
      summary:
        "Checking results every day and stopping the first time they look significant greatly raises the chance of a false win. Random ups and downs will cross the line at some point.",
      defend: "Decide the sample size or duration before starting, and judge the result then (or use a method designed for continuous monitoring).",
    },
    "sample-size": {
      title: "Small samples swing",
      summary:
        "With a few dozen conversions per group, a difference of a few sales looks like a huge percentage. Big percentage lifts on small numbers are usually noise.",
      defend: "Estimate how many users you need to detect a realistic effect before starting, and look at the confidence interval, not only the lift.",
    },
    "many-metrics": {
      title: "Test twenty things, one will \"win\"",
      summary:
        "At the usual 5% threshold, about one in twenty comparisons looks significant by pure chance. Checking many metrics or segments and reporting the one that won is a false win generator.",
      defend: "Name one primary metric before the test. Treat other wins as ideas to test again, or correct for the number of comparisons.",
    },
    novelty: {
      title: "New things get clicked",
      summary:
        "Regular users click on anything that changed, just because it's new. The effect often fades after a week or two, and a short test captures only the bump.",
      defend: "Run long enough to see the effect settle, and compare new users (who don't notice novelty) with returning ones.",
    },
    "srm": {
      title: "Check the split first",
      summary:
        "If a 50/50 test ends with noticeably more users in one group than chance allows, something in the setup is broken (a redirect drops users, bots land in one group). Then the result can't be trusted, whatever it says.",
      defend: "Before reading results, check that group sizes match the planned split. If they don't, find the bug before interpreting anything.",
    },
    guardrail: {
      title: "Watch what you didn't target",
      summary:
        "A change can win its main metric and hurt something else: more sign-ups but more refunds, more clicks but slower pages. Shipping on one metric alone can lose money.",
      defend: "Set guardrail metrics (revenue, refunds, complaints, speed) alongside the main metric and check them before shipping.",
    },
    control: {
      title: "No control group, no test",
      summary:
        "Comparing this month with last month after a change mixes the change with everything else that moved: the season, prices, campaigns, competitors. The difference can't be pinned on the change.",
      defend: "Keep a randomly chosen group on the old version at the same time. Only that comparison isolates the change.",
    },
    "fair-test": {
      title: "A clean win is a win",
      summary:
        "A test with a planned size, a correct split, one primary metric, enough duration and a clear result should ship. Endless second-guessing wastes good tests.",
      defend: "If the test followed its plan and the guardrails are fine, trust it and ship.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "peek-day-4",
      source: "Growth team",
      situation:
        "A test was planned for four weeks. The team checked every morning, and on day 4 the new banner was ahead with p = 0.03, so they stopped it and declared a win.",
      options: [
        { t: "They stopped early when it happened to look significant", right: true },
        { t: "Four weeks was too long to plan" },
        { t: "p = 0.03 is not significant" },
      ],
      why: "Checking every day and stopping at the first p below 0.05 means many chances for noise to cross the line. The false-win rate can be several times the 5% people think they're getting. Run the planned four weeks, then judge.",
      lesson: "peeking",
    },
    {
      id: "tiny-sample",
      source: "Email test",
      situation: "A new subject line \"lifted orders by 60%\". The board deck has the headline.",
      table: {
        columns: ["group", "emails sent", "orders"],
        rows: [
          ["Old subject", "400", "10"],
          ["New subject", "400", "16"],
        ],
      },
      options: [
        { t: "Six orders' difference is too small to tell from chance", right: true },
        { t: "The groups should have been different sizes" },
        { t: "Emails can't be A/B tested" },
      ],
      why: "16 against 10 is 60% more, but it's six orders. With counts this small, a difference like that turns up often by chance; the confidence interval runs from a small loss to a huge gain. Test on a much bigger send.",
      lesson: "sample-size",
    },
    {
      id: "twenty-segments",
      source: "Analyst readout",
      situation:
        "The new product page made no difference overall. But the analyst found that in one of 20 segments (\"Android users in Johor, evenings\") it lifted sales by 22%, p = 0.04, and proposes rolling it out for them.",
      options: [
        { t: "Ship it for that segment only" },
        { t: "With 20 segments checked, about one is expected to \"win\" by chance", right: true },
        { t: "The overall result must be wrong" },
      ],
      why: "At a 5% threshold, checking 20 segments gives about one false win on average. The Johor evening result is an idea for a new test aimed at that segment, not a finding.",
      lesson: "many-metrics",
    },
    {
      id: "metric-shopping",
      source: "Test report",
      situation:
        "Before the test, the primary metric was purchases. Purchases didn't move. The report leads with \"time on page +9%, significant\", one of 15 metrics tracked.",
      options: [
        { t: "Ship it: time on page went up" },
        { t: "Purchases are the wrong metric" },
        { t: "The primary metric didn't move; a win in one of 15 others is likely chance", right: true },
      ],
      why: "The test was designed around purchases, and they didn't change. Picking the one metric of 15 that crossed the line afterwards is how chance wins get reported. Time on page could be a new hypothesis.",
      lesson: "many-metrics",
    },
    {
      id: "novelty-week",
      source: "App team",
      situation:
        "A redesigned home screen lifted clicks by 30% in a one-week test. Almost all of the lift came from returning users; new users clicked the same in both versions.",
      options: [
        { t: "The test is fine: 30% is large" },
        { t: "Probably a novelty bump: run longer and see whether returning users' lift fades", right: true },
        { t: "New users should be removed from the test" },
      ],
      why: "Returning users notice and poke at anything new; new users have nothing to compare with. A lift only among returning users, in one week, is a classic novelty effect. Run it longer and watch whether it settles.",
      lesson: "novelty",
    },
    {
      id: "srm-split",
      source: "Checkout test",
      situation: "A planned 50/50 test of a new checkout. The new version shows a 9% higher conversion rate.",
      table: {
        columns: ["group", "users", "conversion"],
        rows: [
          ["Old checkout", "50,400", "3.20%"],
          ["New checkout", "46,100", "3.49%"],
        ],
      },
      options: [
        { t: "Ship it: 9% lift on big samples" },
        { t: "Conversion should be measured per session" },
        { t: "The split is off: 4,300 fewer users in the new group points to a bug", right: true },
      ],
      why: "With about 96,500 users split at random 50/50, the groups should differ by a few hundred at most, not 4,300. Something is dropping users from the new checkout (often a redirect or a page that fails to load), and those are likely the ones who'd struggle. Fix the bug before trusting 3.49%.",
      lesson: "srm",
    },
    {
      id: "guardrail-refunds",
      source: "Pricing page test",
      situation:
        "A new pricing page lifted sign-ups by 14% (significant, run for the planned 4 weeks). Refund requests from the new group were three times higher.",
      options: [
        { t: "Ship it: the primary metric won cleanly" },
        { t: "Check net revenue: the page may be attracting people who then ask for refunds", right: true },
        { t: "Refunds aren't part of the test" },
      ],
      why: "The sign-up win is real, but triple the refunds suggests the page sets the wrong expectations. Net revenue after refunds is the guardrail that decides. A clean primary result doesn't mean a good change.",
      lesson: "guardrail",
    },
    {
      id: "fair-clean-win",
      source: "Search team",
      situation:
        "Better search results were tested for the planned 3 weeks on 180,000 users, split 50.1/49.9. Purchases rose 3.1% (95% interval +1.4% to +4.8%), the one primary metric. Revenue, refunds and page speed are unchanged.",
      options: [
        { t: "Three weeks is too short" },
        { t: "A 3% lift is too small to matter" },
        { t: "There may be a novelty effect" },
      ],
      why: "Planned duration, a correct split, one primary metric, an interval that stays above zero and clean guardrails. A search ranking change isn't something users click just for being new. This test holds up: ship it.",
      lesson: "fair-test",
    },
    {
      id: "fair-null",
      source: "Button colour test",
      situation:
        "A green \"Buy\" button was tested against blue for the planned 4 weeks on 220,000 users. Difference in purchases: 0.2% (interval −1.1% to +1.5%). The team proposes keeping blue.",
      options: [
        { t: "They should run it until a difference appears" },
        { t: "The test failed and should be thrown away" },
        { t: "They should check 20 segments for a winner" },
      ],
      why: "A clear null is a result: any effect is small, and there's no reason to change. Keeping the current version is the right call. Running until something shows up is peeking; segment-hunting is the twenty-segments trap.",
      lesson: "fair-test",
    },
    {
      id: "before-after",
      source: "Marketing claim",
      situation:
        "The new homepage went live on 1 November for everyone. November sales were 18% higher than October, so marketing says the homepage caused an 18% lift.",
      options: [
        { t: "Ship it everywhere: it's already live" },
        { t: "Measure again in December" },
        { t: "Without a control group, the season and promotions can't be separated from the homepage", right: true },
      ],
      why: "November has the year-end sales season, and other campaigns ran at the same time. A before-and-after comparison mixes them all. Only a randomised split (some visitors still see the old page) isolates the homepage's effect.",
      lesson: "control",
    },
    {
      id: "peek-bayes",
      source: "Dashboard",
      situation:
        "A live dashboard shows test significance updating in real time. A product manager has the authority to stop tests and checks it several times a day.",
      options: [
        { t: "Fine, as long as she waits for p below 0.01" },
        { t: "Hide the live verdict, or use a method built for continuous monitoring, and judge at the planned end", right: true },
        { t: "Show the dashboard to more people" },
      ],
      why: "A stricter threshold reduces the problem but doesn't remove it: repeated looks still inflate false wins. Either judge once at the planned end, or use a sequential method designed for looking often.",
      lesson: "peeking",
    },
    {
      id: "underpowered-null",
      source: "Small B2B site",
      situation:
        "A test on a B2B site with 30 orders a month ran for two weeks. No significant difference, so the team concludes the new pricing table \"has no effect\".",
      options: [
        { t: "The team is right: no effect" },
        { t: "Ship the new table anyway" },
        { t: "The test was too small to detect any realistic effect, so it says very little", right: true },
      ],
      why: "With about 15 orders per two weeks across both groups, only a giant effect could show up. \"Not significant\" here means \"couldn't tell\", not \"no effect\". Work out the sample size needed first, or use a different method (interviews, longer test).",
      lesson: "sample-size",
    },
  ],
};

export default GAME;
