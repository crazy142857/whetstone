// Data visualisation: chart titles. Each round gives a chart's numbers;
// pick the title that tells the reader the point, accurately. Made-up
// company and numbers; the arithmetic is in each `why`.

const GAME = {
  slug: "say-the-point",
  name: "Say the Point",
  pillar: "visualisation",
  blurb:
    "\"Sales by month\" tells the reader nothing. \"Sales doubled because of the new store\" may say too much. Pick the chart title that states the takeaway, and only what the numbers support.",
  intro:
    "A chart's title is the one line everyone reads. A label like 'Revenue by region' makes each reader work out the point alone, and they'll often find a different one. A title that overclaims ('caused', 'proves', 'collapsed') can be worse. Each round gives a chart's numbers. Pick the title that says what matters, accurately.",
  how: [
    "Each round: the numbers behind a chart and who will read it.",
    "Pick the title that states the takeaway the numbers support.",
    "100 points for the right title. The reveal does the sums.",
  ],
  question: "Which title should the chart have?",
  lessons: {
    "point-not-label": {
      title: "A title states the point",
      summary:
        "'Revenue by region, 2026' describes the axes. 'North grew fastest, up 18%' tells the reader what to see. Busy readers only read titles.",
      defend: "Write the takeaway as a sentence, with the key number, and keep the axis description for the subtitle.",
    },
    "point-no-cause": {
      title: "Don't claim a cause the chart can't show",
      summary:
        "A chart can show that two things happened together. Whether one caused the other needs more evidence. 'Because of', 'drove' and 'thanks to' in a title claim more than a line can prove.",
      defend: "Say what moved and when; put possible causes in the text, as possibilities, with the evidence.",
    },
    "point-size": {
      title: "Match the words to the size",
      summary:
        "'Collapsed', 'soared' and 'surged' for a 2% move mislead; 'slightly' for a 40% drop hides a problem. The word should fit the number.",
      defend: "Put the number in the title and choose words that match its size.",
    },
    "point-fair-compare": {
      title: "Compare like with like",
      summary:
        "A record month that's really a longer month, a rise that's just the season, a total that grew because a store opened: the honest title names the fair comparison.",
      defend: "Compare against the same period last year, per day or per store, and say so in the title.",
    },
    "point-one-message": {
      title: "One chart, one message",
      summary:
        "A title that tries to say three things says none of them. If there are three points, that's usually three charts.",
      defend: "Pick the one thing the reader must take away, and make the title about that.",
    },
  },
  scenarios: [
    {
      id: "regions",
      source: "Board pack",
      situation: "A bar chart of 2026 revenue growth by region.",
      table: { columns: ["region", "growth"], rows: [["North", "+18%"], ["Central", "+6%"], ["South", "+5%"], ["East", "+4%"]] },
      options: [
        { t: "Revenue growth by region, 2026" },
        { t: "North grew three times as fast as any other region (+18%)", right: true },
        { t: "Regional performance overview" },
      ],
      why: "18% against 4% to 6% elsewhere is the story, three times the next region. The other two titles leave the board to find it.",
      lesson: "point-not-label",
    },
    {
      id: "complaints",
      source: "Service review",
      situation: "A line chart of weekly complaints for 12 weeks. They fell from about 300 a week to about 180 after the new returns policy in week 6, and stayed there.",
      options: [
        { t: "Weekly complaints, weeks 1 to 12" },
        { t: "Complaints trend analysis" },
        { t: "Complaints fell by about 40% after week 6 and stayed down", right: true },
      ],
      why: "300 to 180 is a 40% fall, and it held. Saying so (and when) is the point; the timing invites the question about the policy without claiming it.",
      lesson: "point-not-label",
    },
    {
      id: "new-store-cause",
      source: "Sales update",
      situation: "Total sales rose 12% in the quarter a new branch opened. The new branch accounts for 3 points of that; existing stores grew 9% after a price rise.",
      options: [
        { t: "Sales up 12%, thanks to the new branch" },
        { t: "Sales up 12%: existing stores +9%, the new branch added 3 points", right: true },
        { t: "The new branch drove record growth" },
      ],
      why: "The new branch explains 3 of the 12 points; existing stores did the other 9. 'Thanks to the new branch' gives it credit for the whole rise.",
      lesson: "point-no-cause",
    },
    {
      id: "training-cause",
      source: "HR report",
      situation: "Teams whose managers took a coaching course have 15% lower staff turnover. Managers chose themselves whether to take it.",
      options: [
        { t: "Coaching course cuts turnover by 15%" },
        { t: "Coaching course proves its worth" },
        { t: "Teams of managers who took the course had 15% lower turnover", right: true },
      ],
      why: "Managers who volunteer may already be better at keeping staff. The chart shows the difference, not that the course caused it; say what was observed.",
      lesson: "point-no-cause",
    },
    {
      id: "small-dip",
      source: "Weekly sales email",
      situation: "Sales this week were RM 1.96m against RM 2.00m last week.",
      options: [
        { t: "Sales collapse this week" },
        { t: "Sales slightly down this week (-2%)", right: true },
        { t: "Sales crisis: urgent action needed" },
      ],
      why: "(1.96 - 2.00) ÷ 2.00 = -2%, an ordinary weekly wobble. 'Collapse' sends people into a panic over noise.",
      lesson: "point-size",
    },
    {
      id: "big-drop-soft",
      source: "Monthly operations review",
      situation: "On-time installations fell from 92% to 55% this month after a scheduling system change.",
      options: [
        { t: "On-time rate fell from 92% to 55% after the scheduling change", right: true },
        { t: "On-time rate slightly below target" },
        { t: "Installation performance, monthly" },
      ],
      why: "A 37-point fall is a serious problem, and 'slightly below target' hides it. The numbers and the timing belong in the title.",
      lesson: "point-size",
    },
    {
      id: "record-month",
      source: "Marketing",
      situation: "December revenue was RM 3.1m, the highest month of the year. December is always the highest month; last December was RM 3.3m.",
      options: [
        { t: "December: our best month ever" },
        { t: "Record revenue in December" },
        { t: "December was the year's best month, but 6% below last December", right: true },
      ],
      why: "December is always the peak, so the fair comparison is last December: 3.1 ÷ 3.3 - 1 ≈ -6%. 'Record' hides a decline.",
      lesson: "point-fair-compare",
    },
    {
      id: "long-month",
      source: "Call centre",
      situation: "Calls answered: 31,000 in March (31 days) against 28,000 in February (28 days).",
      options: [
        { t: "Call volume jumped 11% in March" },
        { t: "Calls per day steady at 1,000 in February and March", right: true },
        { t: "March: busiest month for the call centre" },
      ],
      why: "31,000 ÷ 31 = 1,000 a day; 28,000 ÷ 28 = 1,000 a day. The 11% 'jump' is just three extra days.",
      lesson: "point-fair-compare",
    },
    {
      id: "three-things",
      source: "Quarterly review",
      situation: "One chart shows revenue, margin and headcount by quarter. Revenue rose 8%, margin fell 2 points, headcount was flat. The meeting's question is why profit fell.",
      options: [
        { t: "Revenue up, margin down, headcount flat, costs reviewed, outlook stable" },
        { t: "Margin fell 2 points even as revenue grew 8%", right: true },
        { t: "Quarterly business metrics" },
      ],
      why: "The meeting is about falling profit, so the margin drop against rising revenue is the message. Five points in one title means none of them lands.",
      lesson: "point-one-message",
    },
    {
      id: "dashboard-slide",
      source: "Customer service slide",
      situation: "A chart shows wait times, satisfaction and calls by hour. The thing the manager must act on: waits above 10 minutes every day between 12 and 2 pm.",
      options: [
        { t: "Customer service KPIs by hour" },
        { t: "Wait times, satisfaction and calls by hour of day" },
        { t: "Waits pass 10 minutes every day from 12 to 2 pm", right: true },
      ],
      why: "The lunchtime wait is what someone has to fix (more staff at lunch). The title should point straight at it.",
      lesson: "point-one-message",
    },
  ],
};

export default GAME;
