// Chart Crimes: a chart someone made at work, drawn the way they drew it
// (`chart`), and the same data drawn fairly (`honest`). The player names
// the trick, or says the chart is honest. Same option shape as Stat or Spin:
// three specific readings, at most one `right`, plus HONEST. `lesson` is
// the field-guide entry (lib/data/lessons.js). tests/data.test.mjs checks
// that each crime is really in the spec (the axis really is cut, the
// bubbles really are sized by radius) and that the honest version fixes it.
// Made-up companies and figures throughout.

export const HONEST = "Nothing wrong: it's a fair chart";

export const SCENARIOS = [
  {
    id: "nps-truncated",
    source: "Board deck, slide 4",
    title: "Our customers love us far more than the competition's",
    chart: { type: "bar", labels: ["Us", "Rival A", "Rival B"], values: [44, 41, 42], yMin: 40, yMax: 45, step: 1 },
    honest: { type: "bar", labels: ["Us", "Rival A", "Rival B"], values: [44, 41, 42], yMin: 0, yMax: 50, step: 10 },
    options: [
      { t: "The y axis starts at 40, so a 3-point gap looks like 4 times as much", right: true },
      { t: "The bars should be sorted from highest to lowest" },
      { t: "Satisfaction scores shouldn't be shown as bars" },
    ],
    why: "Our bar looks four times as tall as Rival A's because the axis starts at 40: the visible part is 4 against 1. The real scores are 44 and 41, about 7% apart. Bars show size by their length, so a bar chart's axis has to start at zero.",
    lesson: "truncated-axis",
  },
  {
    id: "rate-truncated",
    source: "Product flyer",
    title: "Our fixed deposit pays much more",
    chart: { type: "bar", labels: ["Our bank", "Bank B", "Bank C"], values: [4.1, 3.9, 3.95], yMin: 3.85, yMax: 4.15, step: 0.05, format: { suffix: "%", decimals: 2 } },
    honest: { type: "bar", labels: ["Our bank", "Bank B", "Bank C"], values: [4.1, 3.9, 3.95], yMin: 0, yMax: 5, step: 1, format: { suffix: "%", decimals: 2 } },
    options: [
      { t: "The rates should be shown as a pie chart" },
      { t: "Three banks is too few to compare" },
      { t: "Cutting the axis at 3.85% turns a 0.2-point gap into a towering one", right: true },
    ],
    why: "On RM 10,000 for a year, 4.10% against 3.90% is RM 20. The chart starts at 3.85%, so the difference fills most of the picture. Drawn from zero, the three bars are nearly the same height, which is the honest story.",
    lesson: "truncated-axis",
  },
  {
    id: "ads-dual-axis",
    source: "Marketing monthly report",
    title: "Ad spend is driving sales in lockstep",
    chart: {
      type: "line",
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      series: [
        { name: "Ad spend (RM k)", values: [50, 70, 90, 110, 130, 150] },
        { name: "Sales (RM k)", values: [2000, 2016, 2032, 2048, 2064, 2080], axis: "right" },
      ],
      yMin: 0, yMax: 160, step: 40,
      rightMin: 1960, rightMax: 2090, rightStep: 26,
    },
    honest: {
      type: "line",
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      series: [
        { name: "Ad spend (Jan = 100)", values: [100, 140, 180, 220, 260, 300] },
        { name: "Sales (Jan = 100)", values: [100, 100.8, 101.6, 102.4, 103.2, 104] },
      ],
      yMin: 0, yMax: 300, step: 50,
    },
    options: [
      { t: "Six months is too short to see a trend" },
      { t: "Two y axes, each scaled to make the lines match: spend tripled, sales rose 4%", right: true },
      { t: "Sales should be shown as bars, not a line" },
    ],
    why: "The right axis runs from RM 1,960k to RM 2,090k, chosen so the sales line sits on top of the spend line. Spend went from 50 to 150 (three times as much); sales went from 2,000 to 2,080 (4% more). With two axes you can make any two rising lines look like twins. Put both on one scale, here as an index where January is 100.",
    lesson: "dual-axis",
  },
  {
    id: "share-window",
    source: "Investor update",
    title: "Our share price is on a strong upward run",
    chart: {
      type: "line",
      labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      series: [{ name: "Share price (RM)", values: [1.2, 1.26, 1.31, 1.35, 1.42, 1.48] }],
      yMin: 1.1, yMax: 1.5, step: 0.1, format: { decimals: 2 },
    },
    honest: {
      type: "line",
      labels: ["2024", "", "", "", "2025", "", "", "", "2026", "", "", "Dec"],
      series: [{ name: "Share price (RM)", values: [3.1, 2.9, 2.6, 2.4, 2.1, 1.8, 1.6, 1.4, 1.25, 1.2, 1.35, 1.48] }],
      yMin: 0, yMax: 3.5, step: 0.5, format: { decimals: 2 },
    },
    options: [
      { t: "It only shows the last six months; over three years it has more than halved", right: true },
      { t: "The y axis should start at zero for a line chart" },
      { t: "Share prices should be shown on a log scale" },
    ],
    why: "Six months of recovery, cut from three years of decline: the price was RM 3.10 at the start of 2024 and is RM 1.48 now. Choosing the start date chooses the story. Ask what the longer history looks like.",
    lesson: "cherry-window",
  },
  {
    id: "signups-cumulative",
    source: "Growth team dashboard",
    title: "Sign-ups keep climbing month after month",
    chart: {
      type: "line",
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      series: [{ name: "Total sign-ups since launch", values: [1200, 2200, 3000, 3650, 4150, 4550] }],
      yMin: 0, yMax: 5000, step: 1000,
    },
    honest: { type: "bar", labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], values: [1200, 1000, 800, 650, 500, 400], yMin: 0, yMax: 1500, step: 500 },
    options: [
      { t: "The line should start at zero" },
      { t: "It's a running total, which always rises; new sign-ups fell every month", right: true },
      { t: "Sign-ups should be split by country" },
    ],
    why: "A running total can only go up (or stay flat), so it always looks like growth. Monthly sign-ups went 1,200, 1,000, 800, 650, 500, 400: down by two thirds. The slope of the total getting flatter is the only clue, and few people read slopes.",
    lesson: "cumulative",
  },
  {
    id: "customers-uneven",
    source: "Strategy offsite",
    title: "Customer growth has slowed sharply",
    chart: { type: "bar", labels: ["2000", "2010", "2020", "2022", "2024"], values: [10, 60, 110, 120, 130], yMin: 0, yMax: 150, step: 50, format: { suffix: "k" } },
    honest: {
      type: "line",
      labels: ["2000", "2010", "2020", "2022", "2024"],
      x: [2000, 2010, 2020, 2022, 2024],
      series: [{ name: "Customers (thousands)", values: [10, 60, 110, 120, 130] }],
      yMin: 0, yMax: 150, step: 50, format: { suffix: "k" },
    },
    options: [
      { t: "Bars should be sorted by size" },
      { t: "The axis should go higher to leave room" },
      { t: "The gaps are 10 years, then 2: per year, growth is the same 5,000 throughout", right: true },
    ],
    why: "The bars are evenly spaced but the years aren't: 2000 to 2010 is ten years, 2022 to 2024 is two. Every period added 5,000 customers a year. Spacing time evenly when it isn't makes steady growth look like a slowdown (or a spurt, the other way round).",
    lesson: "uneven-intervals",
  },
  {
    id: "region-bubbles",
    source: "Sales kick-off",
    title: "The South dwarfs every other region",
    chart: { type: "bubbles", labels: ["North", "Central", "South"], values: [2, 3, 4], sizeBy: "radius", format: { prefix: "RM ", suffix: "m" } },
    honest: { type: "bubbles", labels: ["North", "Central", "South"], values: [2, 3, 4], sizeBy: "area", format: { prefix: "RM ", suffix: "m" } },
    options: [
      { t: "Each bubble's width is scaled to revenue, so its area grows with the square: double looks like four times", right: true },
      { t: "Bubbles should be ordered from largest to smallest" },
      { t: "Revenue should be shown per salesperson" },
    ],
    why: "South earns twice what North does, but its circle is twice as wide, and so four times the area. Our eyes read area. Size circles (and icons, and 3D shapes) by area, or use a bar chart, where length does the work.",
    lesson: "area-scaling",
  },
  {
    id: "office-pie",
    source: "Staff survey results",
    title: "What staff want from the new office",
    chart: { type: "pie", slices: [{ label: "Quiet space", value: 62 }, { label: "Better coffee", value: 48 }, { label: "Meeting rooms", value: 35 }], format: { suffix: "%" } },
    honest: { type: "bar", labels: ["Quiet space", "Better coffee", "Meeting rooms"], values: [62, 48, 35], yMin: 0, yMax: 100, step: 25, format: { suffix: "%" } },
    options: [
      { t: "Pies should have more slices" },
      { t: "The slices add up to 145%: people could pick several, so it isn't parts of a whole", right: true },
      { t: "The colours are too similar" },
    ],
    why: "A pie says \"these parts make up one whole\". The answers add up to 145% because people could tick more than one, so the slices' sizes mean nothing (quiet space looks like 43% of the pie). Show each answer as its own bar out of 100%.",
    lesson: "part-whole",
  },
  {
    id: "complaints-inverted",
    source: "Operations review",
    title: "Complaints since the new returns process",
    chart: {
      type: "line",
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      series: [{ name: "Complaints per week", values: [20, 22, 30, 38, 45, 52] }],
      yMin: 0, yMax: 60, step: 10, invert: true,
    },
    honest: {
      type: "line",
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      series: [{ name: "Complaints per week", values: [20, 22, 30, 38, 45, 52] }],
      yMin: 0, yMax: 60, step: 10,
    },
    options: [
      { t: "The y axis is upside down: zero is at the top, so rising complaints look like a fall", right: true },
      { t: "Complaints should be shown as a running total" },
      { t: "Weekly numbers are too noisy; use a monthly average" },
    ],
    why: "Look at the axis: 0 is at the top and 60 at the bottom. The line heads down the page while complaints went from 20 to 52 a week. Readers assume up means more; flipping the axis flips the message.",
    lesson: "inverted-axis",
  },
  {
    id: "headcount-fair",
    source: "HR quarterly",
    title: "Headcount by department",
    chart: { type: "bar", labels: ["Sales", "Ops", "Finance", "IT"], values: [120, 85, 30, 45], yMin: 0, yMax: 150, step: 50 },
    honest: { type: "bar", labels: ["Sales", "Ops", "Finance", "IT"], values: [120, 85, 30, 45], yMin: 0, yMax: 150, step: 50 },
    options: [
      { t: "The y axis should start at 30, the smallest value" },
      { t: "It should be a pie chart, since it's parts of the company" },
      { t: "The departments should be listed alphabetically" },
    ],
    why: "Bars from zero, one scale, clear labels, a title that just says what it shows. A pie would work too, but makes the four sizes harder to compare. Nothing here bends the data.",
    lesson: "fair-chart",
  },
  {
    id: "delivery-line-fair",
    source: "Logistics dashboard",
    title: "Average delivery time (days)",
    chart: {
      type: "line",
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
      series: [{ name: "Average days to deliver", values: [2.6, 2.5, 2.55, 2.4, 2.3, 2.35, 2.2, 2.1] }],
      yMin: 2, yMax: 2.8, step: 0.2, format: { decimals: 1 },
    },
    honest: {
      type: "line",
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
      series: [{ name: "Average days to deliver", values: [2.6, 2.5, 2.55, 2.4, 2.3, 2.35, 2.2, 2.1] }],
      yMin: 2, yMax: 2.8, step: 0.2, format: { decimals: 1 },
    },
    options: [
      { t: "The y axis doesn't start at zero, so the drop is exaggerated" },
      { t: "Eight months is a cherry-picked window" },
      { t: "Averages hide the slowest deliveries, so the chart is misleading" },
    ],
    why: "A line chart shows change, not size, so it doesn't need to start at zero: a drop from 2.6 to 2.1 days is half a day, and that's what operations cares about. The axis is labelled, the months run evenly, and the title claims nothing. (Bars are different: their length is the message.)",
    lesson: "fair-chart",
  },
  {
    id: "same-scale-fair",
    source: "Finance update",
    title: "Revenue and costs, this year (RM m)",
    chart: {
      type: "line",
      labels: ["Q1", "Q2", "Q3", "Q4"],
      series: [{ name: "Revenue", values: [12, 13, 13.5, 15] }, { name: "Costs", values: [10, 10.5, 11.5, 12] }],
      yMin: 0, yMax: 16, step: 4,
    },
    honest: {
      type: "line",
      labels: ["Q1", "Q2", "Q3", "Q4"],
      series: [{ name: "Revenue", values: [12, 13, 13.5, 15] }, { name: "Costs", values: [10, 10.5, 11.5, 12] }],
      yMin: 0, yMax: 16, step: 4,
    },
    options: [
      { t: "Two lines on one chart always mislead; use two charts" },
      { t: "Four quarters is too few points for a line" },
      { t: "The axis should start at 10 so the gap is easier to see" },
    ],
    why: "Both series share one axis, starting at zero, with units in the title. The gap between the lines is the margin, drawn to scale. Starting at 10 would exaggerate it.",
    lesson: "fair-chart",
  },
];
