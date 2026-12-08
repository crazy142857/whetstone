// Redraw It: a misleading chart and the controls its author used. The
// player changes what's wrong (and leaves what's fine), watching the chart
// redraw. Each control's options carry a `patch` merged onto `base`, in
// order, to make the chart spec (lib/charts/layout.js). `start` is the
// option the author picked; `right` lists the options that make a fair
// chart. Scored per control. Made-up companies and figures throughout.

export const REDRAW_LESSONS = {
  "redraw-zero": {
    game: "redraw",
    title: "Bars start at zero",
    summary:
      "A bar shows a number by its length, so cutting the axis makes small gaps look huge. Fixing it is one setting.",
    defend: "For bar charts, start the axis at zero. If the differences then look small, that's the honest picture.",
  },
  "redraw-lines-zoom": {
    game: "redraw",
    title: "Lines may zoom in",
    summary:
      "A line chart shows change by its slope, not its height, so it can start above zero. Forcing zero on an exchange rate or a temperature flattens real movement into a straight line.",
    defend: "Let a line chart's axis fit the data, label it clearly, and save the zero rule for bars.",
  },
  "redraw-one-scale": {
    game: "redraw",
    title: "Two series, one honest scale",
    summary:
      "Two y axes let the author stretch either line until they seem to move together. Put both on one scale, or index both to 100 at the start, so growth is compared like for like.",
    defend: "Avoid a second y axis. Index both series to the same starting point if their units differ.",
  },
  "redraw-direction": {
    game: "redraw",
    title: "Up means more",
    summary:
      "Readers assume a line going up means the number went up. Flipping the axis turns a rise into a fall at a glance.",
    defend: "Keep the axis the normal way up. If lower is better, say so in the title instead.",
  },
  "redraw-area": {
    game: "redraw",
    title: "Size by area, not radius",
    summary:
      "Doubling a circle's radius quadruples its area, and people read area. Bubbles sized by radius exaggerate every difference.",
    defend: "Size bubbles so their area matches the value, or use bars instead.",
  },
  "redraw-chart-type": {
    game: "redraw",
    title: "Pick the chart for the question",
    summary:
      "A pie only works for parts of one whole; a line implies order between its points. Survey answers that add up to more than 100%, or unrelated regions, need bars.",
    defend: "Use bars to compare separate things, lines for change over time, and pies only for a few parts of one whole.",
  },
  "redraw-sort": {
    game: "redraw",
    title: "Sort to answer 'which is biggest?'",
    summary:
      "Bars in alphabetical or random order make the reader hunt. Sorted by value, the ranking is visible at once.",
    defend: "When the question is a ranking, sort the bars by value (unless the categories have a natural order, like months).",
  },
  "redraw-per-period": {
    game: "redraw",
    title: "Running totals always go up",
    summary:
      "A cumulative chart rises every month, even when each month is worse than the last. It hides a slowdown.",
    defend: "To show how things are going, chart each period's own value, not the running total.",
  },
};

const ZERO_BAR = (yMax, step) => ({ yMin: 0, yMax, step });

export const SCENARIOS = [
  {
    id: "nps",
    source: "Board deck, slide 4",
    title: "Customer score: us against two rivals",
    base: { type: "bar", labels: ["Us", "Rival A", "Rival B"], values: [44, 41, 42] },
    controls: [
      {
        id: "y",
        label: "Y axis starts at",
        options: [{ t: "40", patch: { yMin: 40, yMax: 45, step: 1 } }, { t: "0", patch: ZERO_BAR(50, 10) }],
        start: 0,
        right: [1],
        why: "Bars need zero: from 40, a 3-point gap (44 against 41) looked like four times as much.",
      },
      {
        id: "type",
        label: "Chart type",
        options: [{ t: "Bars", patch: {} }, { t: "Pie", patch: { type: "pie", slices: [{ label: "Us", value: 44 }, { label: "Rival A", value: 41 }, { label: "Rival B", value: 42 }] } }],
        start: 0,
        right: [0],
        why: "Bars were right: three separate companies' scores aren't parts of one whole, so a pie would be wrong.",
      },
    ],
    lesson: "redraw-zero",
  },
  {
    id: "ads-sales",
    source: "Marketing monthly report",
    title: "Ad spend and sales, January to June",
    base: { type: "line", labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"] },
    controls: [
      {
        id: "axes",
        label: "Scale",
        options: [
          {
            t: "Two axes",
            patch: {
              series: [
                { name: "Ad spend (RM k)", values: [50, 70, 90, 110, 130, 150] },
                { name: "Sales (RM k)", values: [2000, 2016, 2032, 2048, 2064, 2080], axis: "right" },
              ],
              yMin: 0, yMax: 160, step: 40, rightMin: 1990, rightMax: 2090, rightStep: 25,
            },
          },
          {
            t: "Both indexed, Jan = 100",
            patch: {
              series: [
                { name: "Ad spend", values: [100, 140, 180, 220, 260, 300] },
                { name: "Sales", values: [100, 100.8, 101.6, 102.4, 103.2, 104] },
              ],
              yMin: 0, yMax: 300, step: 50,
            },
          },
        ],
        start: 0,
        right: [1],
        why: "Indexed to January, ad spend tripled (300) while sales grew 4% (104). The two axes had been stretched so the lines looked identical.",
      },
    ],
    lesson: "redraw-one-scale",
  },
  {
    id: "injuries",
    source: "Safety newsletter",
    title: "Workplace injuries per month",
    base: { type: "line", labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], series: [{ name: "Injuries", values: [4, 5, 7, 8, 10, 12] }], yMin: 0, yMax: 12, step: 4 },
    controls: [
      {
        id: "dir",
        label: "Axis direction",
        options: [{ t: "Up means fewer", patch: { invert: true } }, { t: "Up means more", patch: { invert: false } }],
        start: 0,
        right: [1],
        why: "Upside down, injuries rising from 4 to 12 looked like a fall. The normal way up shows they tripled.",
      },
      {
        id: "y",
        label: "Y axis starts at",
        options: [{ t: "0", patch: {} }, { t: "4", patch: { yMin: 4, yMax: 12, step: 2 } }],
        start: 0,
        right: [0, 1],
        why: "Either is fine for a line: it shows change by slope, so zooming to 4 is allowed. Starting at 0 is fine too.",
      },
    ],
    lesson: "redraw-direction",
  },
  {
    id: "bubbles",
    source: "Regional sales poster",
    title: "Sales by region (RM m)",
    base: { type: "bubbles", labels: ["North", "Central", "South"], values: [10, 20, 40], format: { prefix: "RM", suffix: "m" } },
    controls: [
      {
        id: "size",
        label: "Bubble size follows",
        options: [{ t: "Radius", patch: { sizeBy: "radius" } }, { t: "Area", patch: { sizeBy: "area" } }],
        start: 0,
        right: [1],
        why: "By radius, South (4 times North) looked 16 times bigger. By area, it looks 4 times bigger, as it is.",
      },
    ],
    lesson: "redraw-area",
  },
  {
    id: "survey-pie",
    source: "Staff survey results",
    title: "Which benefits do you use? (pick any)",
    base: {},
    controls: [
      {
        id: "type",
        label: "Chart type",
        options: [
          { t: "Pie", patch: { type: "pie", slices: [{ label: "Medical", value: 82 }, { label: "Gym", value: 35 }, { label: "Training", value: 41 }, { label: "Transport", value: 27 }], format: { suffix: "%" } } },
          { t: "Bars", patch: { type: "bar", labels: ["Medical", "Training", "Gym", "Transport"], values: [82, 41, 35, 27], yMin: 0, yMax: 100, step: 25, format: { suffix: "%" } } },
        ],
        start: 0,
        right: [1],
        why: "People could pick several, so the answers add up to 185%. A pie says the parts make one whole; bars show each share of staff honestly.",
      },
    ],
    lesson: "redraw-chart-type",
  },
  {
    id: "region-line",
    source: "Quarterly review",
    title: "Customers by region",
    base: { format: {} },
    controls: [
      {
        id: "type",
        label: "Chart type",
        options: [
          { t: "Line", patch: { type: "line", labels: ["Penang", "Johor", "Sabah", "Kedah"], series: [{ name: "Customers", values: [3200, 5100, 1800, 2600] }], yMin: 0, yMax: 6000, step: 2000 } },
          { t: "Bars", patch: { type: "bar", labels: ["Penang", "Johor", "Sabah", "Kedah"], values: [3200, 5100, 1800, 2600], yMin: 0, yMax: 6000, step: 2000 } },
        ],
        start: 0,
        right: [1],
        why: "A line implies the regions are in some order and change from one to the next. They're separate places, so bars.",
      },
      {
        id: "sort",
        label: "Order",
        options: [{ t: "As listed", patch: {} }, { t: "Largest first", patch: { labels: ["Johor", "Penang", "Kedah", "Sabah"], values: [5100, 3200, 2600, 1800], series: [{ name: "Customers", values: [5100, 3200, 2600, 1800] }] } }],
        start: 0,
        right: [0, 1],
        why: "With four regions either order reads fine; largest first helps if the question is a ranking.",
      },
    ],
    lesson: "redraw-chart-type",
  },
  {
    id: "cumulative",
    source: "Sales team update",
    title: "Sign-ups this year",
    base: { type: "line", labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"] },
    controls: [
      {
        id: "show",
        label: "Show",
        options: [
          { t: "Running total", patch: { series: [{ name: "Sign-ups so far", values: [900, 1700, 2400, 3000, 3500, 3900] }], yMin: 0, yMax: 4000, step: 1000 } },
          { t: "Each month", patch: { series: [{ name: "Sign-ups that month", values: [900, 800, 700, 600, 500, 400] }], yMin: 0, yMax: 1000, step: 250 } },
        ],
        start: 0,
        right: [1],
        why: "The running total climbed every month, but each month was worse: 900 in January down to 400 in June.",
      },
    ],
    lesson: "redraw-per-period",
  },
  {
    id: "exchange",
    source: "Treasury note, after a colleague \"fixed\" the axis",
    title: "Ringgit per US dollar, by month",
    base: { type: "line", labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], series: [{ name: "MYR per USD", values: [4.45, 4.5, 4.62, 4.7, 4.58, 4.4] }], format: { decimals: 2 } },
    controls: [
      {
        id: "y",
        label: "Y axis starts at",
        options: [{ t: "4.30", patch: { yMin: 4.3, yMax: 4.8, step: 0.1 } }, { t: "0", patch: { yMin: 0, yMax: 5, step: 1 } }],
        start: 1,
        right: [0],
        why: "Zoom in. A 7% swing in a currency (4.40 to 4.70) is big for anyone paying suppliers in dollars; from zero it looks like a flat line.",
      },
    ],
    lesson: "redraw-lines-zoom",
  },
  {
    id: "products",
    source: "Product review",
    title: "Which product sold most last quarter? (units k)",
    base: { yMin: 0, yMax: 60, step: 20 },
    controls: [
      {
        id: "sort",
        label: "Order",
        options: [
          { t: "A to Z", patch: { type: "bar", labels: ["Air fryer", "Blender", "Fan", "Iron", "Kettle", "Rice cooker", "Toaster"], values: [38, 12, 51, 9, 27, 44, 15] } },
          { t: "Largest first", patch: { type: "bar", labels: ["Fan", "Rice cooker", "Air fryer", "Kettle", "Toaster", "Blender", "Iron"], values: [51, 44, 38, 27, 15, 12, 9] } },
        ],
        start: 0,
        right: [1],
        why: "The question is a ranking. Sorted, the fan's lead and the long tail show at once.",
      },
      {
        id: "y",
        label: "Y axis starts at",
        options: [{ t: "0", patch: {} }, { t: "5", patch: { yMin: 5, yMax: 55, step: 10 } }],
        start: 0,
        right: [0],
        why: "It already started at zero, which bars need. Moving it to 5 would make the iron look almost empty.",
      },
    ],
    lesson: "redraw-sort",
  },
  {
    id: "revenue-bars",
    source: "Sales kick-off",
    title: "Revenue by year (RM m)",
    base: { type: "bar", labels: ["2023", "2024", "2025", "2026"], values: [96, 98, 101, 104] },
    controls: [
      {
        id: "y",
        label: "Y axis starts at",
        options: [{ t: "95", patch: { yMin: 95, yMax: 105, step: 5 } }, { t: "0", patch: ZERO_BAR(120, 40) }],
        start: 0,
        right: [1],
        why: "From 95, 2026's bar looked nine times 2023's. Revenue grew about 8% in three years (96 to 104): good, not explosive.",
      },
      {
        id: "sort",
        label: "Order",
        options: [{ t: "By year", patch: {} }, { t: "Largest first", patch: { labels: ["2026", "2025", "2024", "2023"], values: [104, 101, 98, 96] } }],
        start: 0,
        right: [0],
        why: "Years have a natural order. Sorting by size would scramble time.",
      },
    ],
    lesson: "redraw-zero",
  },
];
