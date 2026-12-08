// The data field guide: one entry per trap the "Reading data" deck games
// teach (Stat or Spin, Chart Crimes). Same shape as the AI security
// lessons in lib/security/lessons.js, so DeckGame, the field guide and the
// stats page treat both alike. Plain language on purpose.

export const DATA_GAMES = {
  spin: { name: "Stat or Spin", href: "/spin" },
  charts: { name: "Chart Crimes", href: "/charts" },
};

export const DATA_LESSONS = {
  // Stat or Spin
  "base-rate": {
    game: "spin",
    title: "Forgetting the base rate",
    summary:
      "A test that's \"99% accurate\" still raises mostly false alarms when the thing it looks for is rare. What matters is how common the thing is to begin with, and how often the test fires on everything else.",
    defend:
      "Turn percentages into counts: out of 100,000 cases, how many are real, how many does the test flag, and how many of those flags are right?",
  },
  denominator: {
    game: "spin",
    title: "Counts without rates",
    summary:
      "\"Most of the accidents happen in Penang\" means little if most of the work happens in Penang too. A big count from a big group isn't a big rate.",
    defend: "Divide by the size of each group (staff hours, visitors, orders) before comparing groups.",
  },
  "relative-absolute": {
    game: "spin",
    title: "Percent, points and \"twice as likely\"",
    summary:
      "Going from 4% to 6% is 2 percentage points, and also a 50% rise. \"Twice the risk\" can mean 1 in 1,000 becoming 2 in 1,000. Both sides pick whichever sounds better.",
    defend:
      "Ask for both numbers: the before and after rates, and the absolute difference. Say \"percentage points\" when you mean the gap between two percentages.",
  },
  "mean-median": {
    game: "spin",
    title: "An average that describes nobody",
    summary:
      "A few very large values pull the mean far from the typical case: salaries, order sizes, house prices, time to resolve a ticket. The mean is right; it just isn't \"typical\".",
    defend: "For skewed numbers, ask for the median and a range (say the 10th to 90th percentile) as well as the mean.",
  },
  survivorship: {
    game: "spin",
    title: "Only looking at the survivors",
    summary:
      "Studying the customers who stayed, the projects that shipped or the funds still open tells you nothing about what made the others fail. They had the same traits and left the data.",
    defend: "Before drawing a lesson, ask who is missing from the data and compare them with who's in it.",
  },
  "regression-mean": {
    game: "spin",
    title: "Regression to the mean",
    summary:
      "Pick the worst performers of one period and most will look better next period anyway, because part of a bad result is bad luck. Any fix applied to them looks like it worked.",
    defend: "Compare against a similar group that didn't get the fix, ideally chosen at random.",
  },
  "small-sample": {
    game: "spin",
    title: "Too few to tell",
    summary:
      "Three survey answers or a week of data can swing to 0% or 100% by chance. The smallest groups always fill both the top and the bottom of a league table.",
    defend: "Check how many cases sit behind each number, and be wary of extremes from small groups.",
  },
  cause: {
    game: "spin",
    title: "Correlation sold as cause",
    summary:
      "Two things moving together doesn't say which one drives the other, or whether something else drives both. Keen staff go to optional training and also get promoted; guards are posted where theft is already high.",
    defend:
      "Ask what else differs between the groups, and whether the arrow could point the other way. A randomised test settles it.",
  },
  selection: {
    game: "spin",
    title: "A sample that chose itself",
    summary:
      "People who answer an optional survey, write reviews or are still using the app aren't everyone. The unhappy ones often left before you asked.",
    defend: "Ask who could have answered and who did. A small random sample beats a big self-selected one.",
  },
  "many-tries": {
    game: "spin",
    title: "Try enough things and one will \"win\"",
    summary:
      "Test 20 versions or 20 metrics and, by chance alone, about one will look significant at p < 0.05. Reporting only the winner hides the 19 that didn't.",
    defend: "Decide the one metric and test in advance, and retest a surprise winner before acting on it.",
  },
  "cherry-pick": {
    game: "spin",
    title: "A convenient starting point",
    summary:
      "Measure from the slowest month, the worst day of a crash or the week before a launch, and almost anything looks like growth. Seasons and one-offs do the rest.",
    defend: "Compare with the same period last year, and look at the longer history before and after the chosen window.",
  },
  "fair-claim": {
    game: "spin",
    title: "Some claims hold up",
    summary:
      "A fair comparison has a clear before and after, the same kind of cases on both sides, enough of them, and one measure chosen in advance. Doubting everything is as unhelpful as believing everything.",
    defend: "Check the usual traps, and when none applies, say so and act on it.",
  },

  // Chart Crimes
  "truncated-axis": {
    game: "charts",
    title: "Bars that don't start at zero",
    summary:
      "A bar's length is its message. Start the axis at 40 instead of 0 and a 7% difference can look like 400%. Easy to do by accident, because spreadsheet tools often pick the start for you.",
    defend: "Check where the value axis starts on any bar chart. If it isn't zero, read the numbers, not the bars.",
  },
  "dual-axis": {
    game: "charts",
    title: "Two axes, one convenient story",
    summary:
      "With a separate scale on each side, the chart's maker can stretch either line to match the other. Any two things that both rise can be made to look like they move in lockstep.",
    defend: "Look for numbers on both sides. Ask for both series on one scale, for example each indexed to 100 at the start.",
  },
  "cherry-window": {
    game: "charts",
    title: "A window chosen for the story",
    summary:
      "Six good months cut out of three bad years. The time range is a choice, and whoever chooses it chooses the trend.",
    defend: "Ask what the longer history looks like, and why the chart starts where it does.",
  },
  cumulative: {
    game: "charts",
    title: "Running totals always rise",
    summary:
      "\"Total since launch\" can only go up, so it looks like growth even while every month is worse than the last. The only clue is the line flattening.",
    defend: "Ask for the per-period numbers (per month, per week) next to any running total.",
  },
  "uneven-intervals": {
    game: "charts",
    title: "Time that isn't evenly spaced",
    summary:
      "2000, 2010, 2020, 2022, 2024 drawn as five evenly spaced bars squeezes decades and stretches years. Steady growth then looks like a slowdown, or a spurt.",
    defend: "Read the time labels. Uneven gaps need a time axis with real spacing, or a per-year rate.",
  },
  "area-scaling": {
    game: "charts",
    title: "Shapes sized the wrong way",
    summary:
      "Double a circle's width (or an icon's height) and its area quadruples. Our eyes judge area, so twice the value looks like four times.",
    defend: "Bubbles and icons must be sized by area. When in doubt, a bar chart is clearer.",
  },
  "part-whole": {
    game: "charts",
    title: "A pie that isn't one whole",
    summary:
      "Pie slices only make sense if they add up to 100% of one thing. Survey questions where people tick several answers add up to more, and the slice sizes become meaningless.",
    defend: "Add up the slices. If it isn't 100%, use bars, each out of 100%.",
  },
  "inverted-axis": {
    game: "charts",
    title: "An upside-down axis",
    summary:
      "Put zero at the top and a rising line heads down the page. Readers assume up means more, and few check the axis.",
    defend: "Glance at which end of the axis is zero before reading the shape.",
  },
  "fair-chart": {
    game: "charts",
    title: "A chart drawn fairly",
    summary:
      "Bars from zero, one shared scale, even time steps, the full relevant period, and a title that describes rather than sells. Line charts can start above zero: they show change, not size.",
    defend: "Run the quick checks (axis start, scales, time steps, period, what adds to 100%), and when they pass, trust the chart.",
  },
};
