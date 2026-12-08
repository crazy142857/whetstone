// Data visualisation: colour choices in charts. Each round describes a
// chart's colours and who reads it; pick the fix (or keep it). Made-up data.

const GAME = {
  slug: "colour-check",
  name: "Colour Check",
  pillar: "visualisation",
  blurb:
    "Red and green for good and bad, a rainbow on a heat map, twelve shades for twelve product lines. Colour can make a chart instant or unreadable. Decide what each chart's colours should be.",
  intro:
    "Colour is the first thing people see in a chart and the easiest thing to get wrong. About one man in twelve can't tell red from green, rainbows invent edges that aren't in the data, and too many colours turn a chart into a puzzle. Each round describes a chart's colours and who reads it. Pick the fix, or say it already works.",
  how: [
    "Each round: a chart, its colours, and what readers need from it.",
    "Pick the colour fix that makes the message clear to everyone, or keep it.",
    "100 points for the right call. The reveal explains why.",
  ],
  question: "What should happen to the colours?",
  noneLabel: "The colours work: keep them",
  lessons: {
    "colour-safe": {
      title: "Don't rely on red versus green",
      summary:
        "Red-green colour blindness affects about 8% of men. A chart where red and green carry the meaning reads as two similar browns to them.",
      defend: "Use a colour-blind-safe pair (blue and orange), and add a second cue: labels, icons or position.",
    },
    "colour-sequential": {
      title: "Ordered values need one hue, light to dark",
      summary:
        "For amounts that go from low to high, a single colour from light to dark reads naturally. A rainbow makes people see bands and boundaries that aren't in the data.",
      defend: "Use a sequential palette (one hue, light to dark) for ordered numbers.",
    },
    "colour-diverging": {
      title: "A middle point needs a diverging palette",
      summary:
        "When values go either side of a meaningful middle (target, zero, average), two hues fading to a neutral middle show above and below at a glance.",
      defend: "Use a diverging palette centred on the meaningful middle, with neutral at that point.",
    },
    "colour-highlight": {
      title: "Grey everything but the story",
      summary:
        "When the point is one line or bar, colouring everything equally hides it. Grey for context and one strong colour for the story directs the eye.",
      defend: "Use one accent colour for what matters and grey for the rest, and say why in the title.",
    },
    "colour-too-many": {
      title: "More than six colours is a puzzle",
      summary:
        "People can match only about six colours to a legend reliably. Beyond that they go back and forth between chart and legend and give up.",
      defend: "Group small categories into 'Other', split into small multiples, or label lines directly.",
    },
    "colour-consistent": {
      title: "Same thing, same colour",
      summary:
        "If Online is blue on one chart and orange on the next, readers carry the wrong meaning across. Consistent colours make a set of charts read as one story.",
      defend: "Fix a colour per category across a report or dashboard, and never reuse it for something else.",
    },
    "colour-fine": {
      title: "Sometimes the colours are right",
      summary:
        "A colour-blind-safe pair, a single light-to-dark scale for amounts, or grey plus one accent already does the job.",
      defend: "Leave good colours alone; change them only when a reader would misread the chart.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "traffic-lights",
      source: "Branch scorecard",
      situation: "A table of 40 branches shows each one's status as a green or red dot only: green on target, red below. The regional manager is colour-blind.",
      options: [
        { t: "Use blue and orange, and add 'On target' / 'Below' text or an icon", right: true },
        { t: "Make the red darker" },
        { t: "Add a legend explaining red and green" },
      ],
      why: "To a red-green colour-blind reader both dots look the same, and a legend doesn't help. A safe pair plus a second cue works for everyone.",
      lesson: "colour-safe",
    },
    {
      id: "profit-loss-bars",
      source: "Monthly P&L chart",
      situation: "Bars above zero are green, below zero red. The chart goes into a board pack printed in black and white.",
      options: [
        { t: "Keep red and green: everyone knows them" },
        { t: "Use dark and light shades of one colour, with negative values labelled", right: true },
        { t: "Use a rainbow by month" },
      ],
      why: "In greyscale red and green print as similar greys, and colour-blind readers can't separate them either. Shade plus labels survives print and every reader.",
      lesson: "colour-safe",
    },
    {
      id: "rainbow-heat",
      source: "Sales heat map",
      situation: "A heat map of sales by state and month uses a rainbow: blue, green, yellow, red. Readers keep pointing at the 'yellow band' as if something changed there.",
      options: [
        { t: "Add more rainbow steps for detail" },
        { t: "Use a red-green scale instead" },
        { t: "Use one hue from light (low) to dark (high)", right: true },
      ],
      why: "A rainbow's bright yellow creates a boundary that isn't in the data. One hue light to dark lets readers compare amounts without false edges.",
      lesson: "colour-sequential",
    },
    {
      id: "map-population",
      source: "Customer density map",
      situation: "A map shades districts by customers per 1,000 people, using ten unrelated colours (purple, teal, pink...).",
      options: [
        { t: "A single blue from light to dark", right: true },
        { t: "Keep it: every district is distinct" },
        { t: "A diverging red-blue palette" },
      ],
      why: "Density is one ordered number, so one light-to-dark hue reads instantly. Unrelated colours have no order, and diverging implies a meaningful middle there isn't.",
      lesson: "colour-sequential",
    },
    {
      id: "vs-target",
      source: "Store performance map",
      situation: "Stores are shaded by sales versus target, from -30% to +30%, using a light-to-dark green scale.",
      options: [
        { t: "Keep the single green scale" },
        { t: "Use two hues, orange below target and blue above, with a neutral colour at 0%", right: true },
        { t: "Use a rainbow scale" },
      ],
      why: "The question is above or below target. With one green, a store at -5% and one at +5% look like neighbours; a diverging scale centred on 0% separates them.",
      lesson: "colour-diverging",
    },
    {
      id: "survey-scale",
      source: "Staff survey",
      situation: "A stacked bar shows answers from 'Strongly disagree' to 'Strongly agree'. Each of the five answers has a random colour.",
      options: [
        { t: "Five shades of one colour" },
        { t: "Random colours are fine with a legend" },
        { t: "Two hues for disagree and agree, fading to grey for neutral", right: true },
      ],
      why: "The scale has a middle (neutral) and two sides. A diverging palette shows at a glance how much of the bar leans each way.",
      lesson: "colour-diverging",
    },
    {
      id: "one-line",
      source: "Market share chart",
      situation: "Eight competitors' market share lines, each a bright colour. The slide's point is that your company overtook the leader in May.",
      options: [
        { t: "Your company in one strong colour, the leader in dark grey, the rest light grey", right: true },
        { t: "Thicker lines for everyone" },
        { t: "Add a bigger legend" },
      ],
      why: "With eight bright lines nobody finds the crossing. Grey the context and colour the story, and the May crossing jumps out.",
      lesson: "colour-highlight",
    },
    {
      id: "product-lines",
      source: "Revenue by product line",
      situation: "A line chart of 14 product lines, each with its own colour and a legend.",
      options: [
        { t: "Use a 14-colour palette that's more distinct" },
        { t: "Show the top five and group the rest as 'Other', or split into small charts", right: true },
        { t: "Keep it and make it bigger" },
      ],
      why: "No one can match 14 colours to a legend. Fewer series or small multiples with direct labels make each line findable.",
      lesson: "colour-too-many",
    },
    {
      id: "channel-swap",
      source: "Sales dashboard",
      situation: "On the first chart Online is blue and Stores orange. On the next chart the tool assigned Online orange and Stores blue.",
      options: [
        { t: "Fine: each chart has a legend" },
        { t: "Set Online blue and Stores orange on every chart", right: true },
        { t: "Use different colours on every chart so they look distinct" },
      ],
      why: "Readers learn 'blue is Online' from the first chart and misread the second. Fixing one colour per channel across the dashboard prevents that.",
      lesson: "colour-consistent",
    },
    {
      id: "good-pair",
      source: "Weekly report",
      situation: "A bar chart compares this year (dark blue) with last year (light grey), with values labelled on each bar.",
      options: [
        { t: "Use red for this year to stand out" },
        { t: "Add a rainbow so each week is different" },
        { t: "Use green and red for up and down weeks" },
      ],
      why: "Dark blue for now and grey for the comparison is clear, prints well and is colour-blind safe, and the labels give exact values. Nothing to fix.",
      lesson: "colour-fine",
    },
    {
      id: "good-sequential",
      source: "Warehouse dashboard",
      situation: "A heat map of picking times by hour and aisle, shaded light yellow (fast) to dark brown (slow), with a scale legend.",
      options: [
        { t: "Switch to a rainbow for more contrast" },
        { t: "Use red for slow and green for fast" },
        { t: "Use a diverging blue-red palette" },
      ],
      why: "Picking time is one ordered number, and light-to-dark in one hue family is the right palette. A diverging palette would need a meaningful middle.",
      lesson: "colour-fine",
    },
  ],
};

export default GAME;
