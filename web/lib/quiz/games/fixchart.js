// Data visualisation: a chart that's honest but hard to read. Pick the one
// change that helps the reader most. Made-up company and charts.

const GAME = {
  slug: "fix-chart",
  name: "Fix This Chart",
  pillar: "visualisation",
  blurb:
    "Twelve rainbow colours, a legend miles from its lines, bars in alphabetical order, red and green for a colour-blind director. Pick the one change that makes the chart readable at a glance.",
  intro:
    "Many charts aren't misleading, just hard work: the reader decodes colours, hunts for the legend and squints at gridlines before getting the point. Small changes fix most of it. Each round describes a chart and its audience. Pick the change that helps most.",
  how: [
    "Each round: a chart, who reads it and what it's for.",
    "Pick the one change that helps the reader most.",
    "100 points for the best change. The reveal explains why.",
  ],
  question: "Which change helps most?",
  lessons: {
    "label-directly": {
      title: "Label lines and bars directly",
      summary:
        "A legend makes the reader match colours back and forth. Putting each series' name at the end of its line, or the value on each bar, removes the decoding step.",
      defend: "Label series directly where they are, and drop the legend when you can.",
    },
    "sort-order": {
      title: "Sort to show the ranking",
      summary:
        "Alphabetical order is right for a lookup and wrong for a comparison. Bars sorted by value let the reader see the biggest, the smallest and the gaps at once.",
      defend: "Sort bars by value unless the categories have a natural order (months, age bands, steps).",
    },
    "colour-purpose": {
      title: "Use colour to highlight, not decorate",
      summary:
        "A different colour for every bar means nothing stands out. Grey for context and one strong colour for what matters directs the eye to the point.",
      defend: "Use colour only when it means something: highlight the item the message is about and keep the rest neutral.",
    },
    "colour-blind": {
      title: "Don't rely on red versus green",
      summary:
        "About 1 in 12 men has red-green colour blindness. A chart where good and bad differ only by red and green is unreadable to them.",
      defend: "Use colour pairs that differ in lightness (blue and orange), and add labels or symbols so colour isn't the only signal.",
    },
    "say-the-point": {
      title: "Put the finding in the title",
      summary:
        "\"Sales by month\" makes every reader work out the message themselves, and they may land on different ones. A title that states the finding tells them what to look for.",
      defend: "Write the title as the takeaway (\"Online sales overtook stores in August\") and keep the description in a subtitle.",
    },
    declutter: {
      title: "Remove what doesn't carry data",
      summary:
        "Heavy gridlines, borders, 3D effects, shadows and long decimals all compete with the data. Every removed element makes the data itself easier to see.",
      defend: "Strip decoration, lighten gridlines, round numbers to what the decision needs.",
    },
    "same-scale": {
      title: "Small multiples need the same scale",
      summary:
        "A grid of small charts invites comparison across them. If each has its own axis range, a flat line in one looks as steep as a rise in another.",
      defend: "Share axes across small multiples, unless the point is each one's shape rather than size, and then say so.",
    },
  },
  scenarios: [
    {
      id: "legend-hunt",
      source: "Monthly trend, 5 product lines",
      situation: "A line chart with five coloured lines, and a legend in a box at the bottom right, far from the lines. Readers keep asking which line is which.",
      options: [
        { t: "Make the legend bigger" },
        { t: "Put each product's name at the end of its line and drop the legend", right: true },
        { t: "Use thicker lines" },
      ],
      why: "With direct labels the reader sees the name where the line is, no back and forth. A bigger legend is still a decoding step.",
      lesson: "label-directly",
    },
    {
      id: "alphabetical-bars",
      source: "Branch scorecard",
      situation: "A bar chart of customer satisfaction for 14 branches, in alphabetical order. The regional manager wants to know which branches need attention.",
      options: [
        { t: "Sort the bars from lowest to highest score", right: true },
        { t: "Give each branch its own colour" },
        { t: "Switch to a pie chart" },
      ],
      why: "Sorted, the weakest branches sit together at one end and the gaps are obvious. Alphabetical order makes the manager scan all 14 to find them.",
      lesson: "sort-order",
    },
    {
      id: "rainbow-bars",
      source: "Sales by product, board slide",
      situation: "Ten bars, each a different bright colour. The point of the slide is that Motorised Blinds overtook Curtains.",
      options: [
        { t: "Add a legend for the colours" },
        { t: "Make all bars grey except Motorised Blinds, in a strong colour", right: true },
        { t: "Add data labels in matching colours" },
      ],
      why: "Ten colours means nothing stands out. One highlighted bar against grey points the eye straight at the message.",
      lesson: "colour-purpose",
    },
    {
      id: "red-green",
      source: "Target status by store",
      situation: "A map with stores shown as red (below target) or green (above target) dots. The sales director is red-green colour-blind.",
      options: [
        { t: "Make the red darker" },
        { t: "Add a legend explaining red and green" },
        { t: "Use blue and orange and add a symbol (✓ or ✗) beside each store", right: true },
      ],
      why: "To a red-green colour-blind reader the dots look the same however they're explained. Colours that differ in lightness, plus a symbol, work for everyone.",
      lesson: "colour-blind",
    },
    {
      id: "generic-title",
      source: "Quarterly review deck",
      situation: "A line chart titled \"Online vs store sales, 2025–2026\". The important point is that online passed stores in August for the first time.",
      options: [
        { t: "Retitle it \"Online sales passed stores for the first time in August\"", right: true },
        { t: "Add more months of history" },
        { t: "Add a table of the values under the chart" },
      ],
      why: "A takeaway title tells every reader what to look for, and they all leave with the same message. Keep the description as a smaller subtitle.",
      lesson: "say-the-point",
    },
    {
      id: "3d-gridlines",
      source: "Finance dashboard",
      situation: "A 3D column chart with heavy black gridlines every RM 10,000, a shaded background and values shown to two decimal places (RM 482,913.27).",
      options: [
        { t: "Add a trend line" },
        { t: "Make it flat, lighten or remove the gridlines and round values to RM 483k", right: true },
        { t: "Change the background colour" },
      ],
      why: "3D distorts heights, heavy gridlines compete with the bars, and cents add nothing to a monthly view. Removing the decoration leaves the data clear.",
      lesson: "declutter",
    },
    {
      id: "own-scales",
      source: "Branch trends, 12 small charts",
      situation: "A grid of 12 small line charts, one per branch. Each chart sets its own y-axis, so a branch with RM 20k sales looks as busy as one with RM 900k.",
      options: [
        { t: "Put all 12 lines on one chart" },
        { t: "Add axis labels to each chart" },
        { t: "Give all 12 charts the same y-axis range", right: true },
      ],
      why: "Readers compare small multiples side by side, so they need a shared scale. (If the point were only each branch's shape, keeping separate scales and saying so in the title would be fair.)",
      lesson: "same-scale",
    },
    {
      id: "bar-values",
      source: "Cost breakdown",
      situation: "A horizontal bar chart of six cost categories, with a fine x-axis and gridlines. Managers keep reading values off the axis and getting them slightly wrong.",
      options: [
        { t: "Add more gridlines" },
        { t: "Put the value at the end of each bar and drop the axis", right: true },
        { t: "Make the bars thicker" },
      ],
      why: "When readers need the numbers, labelling each bar gives them exactly, and the axis and gridlines can go. More gridlines just add clutter.",
      lesson: "label-directly",
    },
    {
      id: "months-sorted",
      source: "Monthly sales",
      situation: "A colleague sorted a bar chart of the 12 months' sales from highest to lowest, to \"show the ranking\". The audience wants to see the year's pattern.",
      options: [
        { t: "Keep it sorted: sorted bars are always better" },
        { t: "Put the months back in calendar order (or use a line)", right: true },
        { t: "Colour the months by season" },
      ],
      why: "Months have a natural order, and the pattern through the year is the point. Sorting by value breaks it. Sort categories by value only when they have no order of their own.",
      lesson: "sort-order",
    },
    {
      id: "highlight-one",
      source: "Team performance slide",
      situation: "A line chart of 8 sales reps' monthly sales, all lines in different colours. The slide is about Aisyah's turnaround since June.",
      options: [
        { t: "Draw the other 7 reps in light grey and Aisyah's line in a strong colour, labelled", right: true },
        { t: "Remove the other reps entirely" },
        { t: "Use a different chart for each rep" },
      ],
      why: "Grey context lines show how her turnaround compares with the team, and the one coloured, labelled line makes her the subject. Removing the others loses the comparison.",
      lesson: "colour-purpose",
    },
    {
      id: "traffic-light-table",
      source: "KPI table",
      situation: "A KPI table where cells are filled red, amber or green. Printed in black and white for the board pack, every cell looks the same grey.",
      options: [
        { t: "Ask the board to view it on screen" },
        { t: "Use brighter colours" },
        { t: "Add a word or symbol in each cell (on track, at risk, off track)", right: true },
      ],
      why: "Colour alone disappears in greyscale printing and for colour-blind readers. A word or symbol carries the status whatever the colours do.",
      lesson: "colour-blind",
    },
  ],
};

export default GAME;
