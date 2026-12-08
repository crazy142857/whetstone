// Data visualisation: pick the chart that answers the question. Each round
// is a question someone needs answered and the data they have.

const GAME = {
  slug: "pick-chart",
  name: "Pick the Chart",
  pillar: "visualisation",
  blurb:
    "Twelve months of sales, 40 product lines, delivery times for 3,000 orders. Pick the chart that answers the question at a glance, not the one that looks impressive.",
  intro:
    "Chart Crimes is about charts that mislead. This one is about charts that don't help: a pie with 14 slices, a line through categories, a 3D bar nobody can read. The right chart depends on the question. Each round gives you the question and the data; pick the chart.",
  how: [
    "Each round: a question, the data available and four chart options.",
    "Pick the chart a busy reader would understand fastest and most accurately.",
    "100 points for the best pick. The reveal says why.",
  ],
  question: "Which chart answers it best?",
  lessons: {
    "line-time": {
      title: "Lines for change over time",
      summary:
        "A line connects points in order, so the eye reads rises, falls and turning points. That's right for time, and wrong for categories with no order between them.",
      defend: "Use a line chart for a value over time; use bars for separate categories.",
    },
    "bars-compare": {
      title: "Sorted bars for comparing",
      summary:
        "People compare lengths from a common baseline far more accurately than angles, areas or colours. Sorting the bars makes the ranking readable instantly.",
      defend: "To compare categories, use horizontal bars sorted by value, starting at zero. Horizontal bars also fit long labels.",
    },
    distribution: {
      title: "Show the spread, not just the average",
      summary:
        "An average hides whether values are bunched, spread out or split into two groups, and how long the tail is. For \"how long do deliveries take\" the tail is often the point.",
      defend: "Use a histogram (or a box plot to compare several groups) to show how values are spread.",
    },
    relationship: {
      title: "Scatter for relationships",
      summary:
        "Whether two measures move together (spend and visits, price and volume) is a question about pairs of values. A scatter plot shows the pattern and the exceptions at once.",
      defend: "Plot one measure against the other, one dot per item. Add labels only for the dots you discuss.",
    },
    "shares": {
      title: "Parts of a whole",
      summary:
        "Pies work only for two or three parts that clearly differ. With many parts, or for comparing shares across groups, slices become unreadable.",
      defend: "For shares, prefer a single stacked bar or sorted bars of percentages; use a 100% stacked bar to compare shares across groups.",
    },
    "small-multiples": {
      title: "Small multiples beat spaghetti",
      summary:
        "Ten lines on one chart cross and tangle, and colours run out. The same chart repeated for each item, on the same scale, is easier to read.",
      defend: "With more than four or five series, draw one small chart per series on shared axes, in a grid.",
    },
    "table-lookup": {
      title: "Sometimes a table wins",
      summary:
        "When readers need to look up exact values (a price list, each branch's target), a chart forces them to estimate. A well-formatted table is faster.",
      defend: "Use a table when people look up exact numbers; use a chart when they need to see a pattern.",
    },
  },
  scenarios: [
    {
      id: "monthly-sales",
      source: "Sales director",
      situation: "\"Has revenue been growing this year, and when did it dip?\" You have monthly revenue for 24 months.",
      options: [
        { t: "A pie chart of revenue by month" },
        { t: "A line chart of revenue by month", right: true },
        { t: "A table of 24 monthly figures" },
        { t: "A single number: total revenue" },
      ],
      why: "Growth and dips are about change over time, which a line shows directly. A pie of months makes no sense (months aren't parts you compare by share), and a table makes the reader work out the trend.",
      lesson: "line-time",
    },
    {
      id: "branch-ranking",
      source: "Regional manager",
      situation: "\"Which of our 14 branches sold most last quarter, and which least?\"",
      options: [
        { t: "A pie chart with a slice per branch" },
        { t: "A line chart across branches in alphabetical order" },
        { t: "Horizontal bars, sorted from highest to lowest", right: true },
        { t: "A map with bubbles sized by sales" },
      ],
      why: "Sorted bars give the ranking at a glance, and lengths from a shared baseline are easy to compare accurately. Fourteen pie slices can't be compared, a line implies an order between branches that isn't there, and bubble sizes are hard to judge.",
      lesson: "bars-compare",
    },
    {
      id: "product-lines-labels",
      source: "Product team",
      situation: "\"How do our 9 product lines compare on return rate?\" The product names are long, like \"Motorised Roller Blinds (Blackout)\".",
      options: [
        { t: "Horizontal bars sorted by return rate", right: true },
        { t: "Vertical bars with labels rotated 45 degrees" },
        { t: "A donut chart" },
      ],
      why: "Horizontal bars leave room for long labels to read normally, and sorting shows the ranking. Rotated labels are slow to read; a donut shows share of a whole, which return rates aren't.",
      lesson: "bars-compare",
    },
    {
      id: "delivery-spread",
      source: "Operations",
      situation: "\"How long do deliveries take? Customers complain some take forever.\" You have delivery times for 3,000 orders.",
      options: [
        { t: "The average delivery time as a big number" },
        { t: "A line chart of delivery time by order number" },
        { t: "A pie of orders by day of the week" },
        { t: "A histogram of delivery times", right: true },
      ],
      why: "The complaint is about the slow tail, which an average hides. A histogram shows how many orders take 2 days, 5 days, 15 days, so the tail is visible and countable.",
      lesson: "distribution",
    },
    {
      id: "compare-spreads",
      source: "Service manager",
      situation: "\"Do some installation teams take far longer than others, or is it the odd job?\" You have install times for 6 teams, about 200 jobs each.",
      options: [
        { t: "Bars of each team's average time" },
        { t: "Box plots of install time, one per team, side by side", right: true },
        { t: "A pie of total hours by team" },
      ],
      why: "\"Is it the odd job?\" is a question about spread. Box plots show each team's middle, range and outliers side by side, so you can see whether a team is slow overall or has a few very long jobs. Averages can't tell those apart.",
      lesson: "distribution",
    },
    {
      id: "spend-visits",
      source: "Marketing",
      situation: "\"Do stores with more marketing spend get more visits?\" You have spend and visits for 60 stores.",
      options: [
        { t: "Two bar charts side by side: spend by store and visits by store" },
        { t: "A line chart of spend and visits by store" },
        { t: "A scatter plot: spend against visits, one dot per store", right: true },
      ],
      why: "The question is about pairs of numbers, and a scatter plot shows the relationship (and the stores that don't fit) in one view. Two bar charts make the reader match 60 stores across charts.",
      lesson: "relationship",
    },
    {
      id: "channel-share",
      source: "Board pack",
      situation: "\"What share of sales is online versus in store?\" Online is 28%, store 72%.",
      options: [
        { t: "A single stacked bar or a simple two-slice pie", right: true },
        { t: "A line chart" },
        { t: "A 3D pie" },
        { t: "A scatter plot" },
      ],
      why: "Two parts of a whole with a clear difference is the one case where a pie works, and a single stacked bar works as well. 3D distorts the slices: the front ones look bigger.",
      lesson: "shares",
    },
    {
      id: "share-by-region",
      source: "Category review",
      situation: "\"How does the mix of blinds, curtains and shutters differ across our 5 regions?\"",
      options: [
        { t: "Five pie charts, one per region" },
        { t: "100% stacked bars, one bar per region", right: true },
        { t: "One pie for the whole company" },
      ],
      why: "Comparing shares across groups needs a shared baseline. 100% stacked bars line the regions up so differences in mix are easy to see. Comparing slices across five pies means judging angles chart to chart.",
      lesson: "shares",
    },
    {
      id: "twelve-products-trend",
      source: "Product review",
      situation: "\"How has each of our 12 product lines sold month by month over two years?\"",
      options: [
        { t: "One line chart with 12 coloured lines" },
        { t: "A stacked area chart of all 12" },
        { t: "A grid of 12 small line charts on the same scale", right: true },
      ],
      why: "Twelve lines on one chart tangle and need twelve distinguishable colours. A stacked area hides each line's own trend (only the bottom one has a flat baseline). Small multiples show each trend clearly and still allow comparison on a shared scale.",
      lesson: "small-multiples",
    },
    {
      id: "branch-targets",
      source: "Branch managers",
      situation: "Each branch manager needs to look up their exact monthly target and year-to-date sales for 14 branches.",
      options: [
        { t: "A table with one row per branch: target, sales, % of target", right: true },
        { t: "A bar chart of targets" },
        { t: "A bubble chart of targets and sales" },
      ],
      why: "They need exact numbers for their own branch, not a pattern. A clear table (sorted, with % of target) answers that in a second. A chart makes them estimate values off an axis.",
      lesson: "table-lookup",
    },
    {
      id: "price-volume",
      source: "Pricing team",
      situation: "\"Do our pricier products sell fewer units?\" You have price and units sold for 85 products.",
      options: [
        { t: "Bars of units sold, sorted by units" },
        { t: "A scatter plot: price against units, one dot per product", right: true },
        { t: "A line chart of price by product" },
      ],
      why: "Price against volume is a relationship between two measures. A scatter plot shows whether the dots slope down, and which products break the pattern. Sorted bars show only one of the two measures.",
      lesson: "relationship",
    },
    {
      id: "categories-line",
      source: "Dashboard review",
      situation: "A dashboard shows sales by product category (Blinds, Curtains, Shutters, Awnings) as a line chart. What should it be?",
      options: [
        { t: "Bars: the categories have no order, so a connecting line suggests a trend that isn't there", right: true },
        { t: "A line is fine: it shows the values" },
        { t: "A radar chart" },
      ],
      why: "A line implies the points are a sequence (time, size, steps). Between unrelated categories, the slope from Curtains to Shutters means nothing. Bars compare the values without suggesting a trend.",
      lesson: "line-time",
    },
  ],
};

export default GAME;
