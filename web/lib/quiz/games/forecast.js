// Business analytics: a forecast and the assumptions under it. Each round
// shows the plan's numbers; pick the assumption that breaks it (or say it
// holds). Made-up company and numbers; the arithmetic is in each `why`.

const GAME = {
  slug: "forecast-or-fantasy",
  name: "Forecast or Fantasy",
  pillar: "business",
  blurb:
    "Growth that never slows, a price rise nobody notices, a December that's somehow average. Every plan rests on a few assumptions. Find the one that turns a forecast into a fantasy.",
  intro:
    "A forecast is only as good as its assumptions, and the dangerous ones are usually stated in a footnote or not at all. Each round is a plan from work: a target, a budget, a business case. Read the assumptions, do a little arithmetic, and pick the one that doesn't hold, or say the plan is sound.",
  how: [
    "Each round: a forecast and the assumptions it rests on.",
    "Pick the assumption that breaks it, or say it holds up.",
    "100 points for the right call. The reveal does the sums.",
  ],
  question: "What's wrong with this forecast?",
  noneLabel: "It holds up",
  lessons: {
    "fc-straight-line": {
      title: "Growth doesn't stay straight",
      summary:
        "A launch month's growth rate, carried forward for years, soon needs more customers than exist. Early growth comes from the easiest customers; it slows as the market fills.",
      defend: "Check what the forecast implies at the end (customers, share of the market) and whether that's believable.",
    },
    "fc-no-reaction": {
      title: "People react",
      summary:
        "A price rise loses some customers, a competitor answers a promotion, a cut in service raises complaints. A plan that changes one thing and holds everything else still is usually too rosy.",
      defend: "For every lever the plan pulls, ask who reacts and how, and include a reasonable reaction.",
    },
    "fc-season": {
      title: "Seasons repeat",
      summary:
        "Projecting a year from a strong (or weak) month, or comparing a festive month with an ordinary one, builds the season into the forecast as if it were the trend.",
      defend: "Use the same month last year, or a full year's pattern, before projecting forward.",
    },
    "fc-one-off": {
      title: "One-offs don't repeat",
      summary:
        "A big order, a stock clearance or a competitor's outage lifts one period. Treating it as the new normal sets a target nobody can hit.",
      defend: "Strip one-offs out of the base before projecting, and list them separately.",
    },
    "fc-capacity": {
      title: "Check the plan can be delivered",
      summary:
        "Sales targets need installers, stock and staff. A forecast that sells more than the business can make, deliver or support is a fantasy, however good the demand.",
      defend: "Check the forecast against capacity: people, stock, machines and cash.",
    },
    "fc-holds": {
      title: "A sound forecast",
      summary:
        "Assumptions drawn from the business's own history, a season accounted for, a range rather than a single number and capacity checked: that's a forecast you can plan with.",
      defend: "Keep forecasts like this, and compare them with what actually happens each month.",
      fair: true,
    },
  },
  scenarios: [
    {
      id: "app-growth",
      source: "Business case",
      situation: "A new booking app got 2,000 users in its first month and grew 30% a month for three months. The plan assumes 30% a month for the next three years. The target market is about 1.5 million people.",
      options: [
        { t: "30% a month for three years needs far more users than the market has", right: true },
        { t: "The first month is too small to start from" },
        { t: "Three years is too short a plan" },
      ],
      why: "1.3^36 is about 12,700, so 2,000 users becomes about 25 million, many times the 1.5 million people in the market. Early growth slows as the easy customers are reached.",
      lesson: "fc-straight-line",
    },
    {
      id: "store-rollout",
      source: "Expansion plan",
      situation: "Sales grew 25% a year for three years as the company opened stores in big cities. The plan keeps 25% a year by opening in smaller towns, where each store sold about half as much in a trial.",
      options: [
        { t: "Three years of history isn't enough" },
        { t: "Small-town stores sell about half as much, so the same growth needs twice as many openings", right: true },
        { t: "Store openings don't affect sales" },
      ],
      why: "The past growth came from the strongest locations. If each new store sells half as much, keeping 25% needs about twice the openings each year, or the growth slows.",
      lesson: "fc-straight-line",
    },
    {
      id: "price-rise",
      source: "Budget 2027",
      situation: "The plan raises prices 15% and assumes every customer stays, so revenue rises 15%. Last time prices rose 8%, about 6% of customers left within a year.",
      options: [
        { t: "15% is too small a rise" },
        { t: "It's fine: the price rise is the plan" },
        { t: "It assumes no customers leave, when even an 8% rise lost about 6%", right: true },
      ],
      why: "If roughly 10% leave after a 15% rise, revenue is 1.15 × 0.90 ≈ 1.035, a 3.5% rise, not 15%. The plan pulls a lever and assumes no one reacts.",
      lesson: "fc-no-reaction",
    },
    {
      id: "promo-copy",
      source: "Marketing plan",
      situation: "A 20%-off promotion lifted sales 40% in a test week. The plan runs it every week for a quarter and books 40% more sales all quarter. Two competitors usually match promotions within a fortnight.",
      options: [
        { t: "It assumes competitors don't respond and customers don't just wait for the discount", right: true },
        { t: "The test week was too long" },
        { t: "20% is the wrong discount" },
      ],
      why: "A one-week test can't show what happens when competitors match and customers learn to wait. Expect the lift to shrink fast, and the 20% discount to stay.",
      lesson: "fc-no-reaction",
    },
    {
      id: "december-base",
      source: "Retail forecast",
      situation: "December sales were RM 3.2 million. The forecast for next year is 12 × RM 3.2m = RM 38.4m. December is usually about 1.6 times an average month.",
      options: [
        { t: "It should use 13 months" },
        { t: "December is a peak month, so the year is about RM 24m, not RM 38.4m", right: true },
        { t: "It holds up" },
      ],
      why: "An average month is about 3.2 ÷ 1.6 = RM 2.0m, so a year is about 12 × 2.0 = RM 24m. Multiplying the festive peak by 12 overstates the year by about RM 14m.",
      lesson: "fc-season",
    },
    {
      id: "slow-month",
      source: "Branch review",
      situation: "A branch's sales in Ramadan were 30% below its usual month. The regional manager projects the whole year 30% down and proposes closing it.",
      options: [
        { t: "The branch should close earlier" },
        { t: "Ramadan isn't relevant to sales" },
        { t: "One seasonally slow month is projected over the year; compare with last year's Ramadan", right: true },
      ],
      why: "If last year's Ramadan was also about 30% below normal, the branch is on track. Projecting a seasonal dip over twelve months turns a pattern into a crisis.",
      lesson: "fc-season",
    },
    {
      id: "big-order",
      source: "Sales target",
      situation: "Last year's sales were RM 10m, including one hotel order of RM 2m that won't repeat. Next year's target is last year plus 10%: RM 11m.",
      options: [
        { t: "The target includes a one-off; the real base is RM 8m, so +10% is RM 8.8m", right: true },
        { t: "10% growth is too low" },
        { t: "The hotel order should be counted twice" },
      ],
      why: "Without the one-off hotel order, the base is RM 8m. Hitting RM 11m would need 37.5% growth (11 ÷ 8), not 10%. Strip one-offs out before setting targets.",
      lesson: "fc-one-off",
    },
    {
      id: "outage-boost",
      source: "Quarterly forecast",
      situation: "Online orders jumped 25% in March while a competitor's site was down for two weeks. The forecast treats March as the new run rate.",
      options: [
        { t: "It holds up: customers found you" },
        { t: "March should be ignored entirely" },
        { t: "Much of March's jump came from the competitor's outage, so it's not a run rate", right: true },
      ],
      why: "Some of those customers may stay, but most will drift back once the competitor is up. Forecast from the months before March, and track how many March customers return.",
      lesson: "fc-one-off",
    },
    {
      id: "installers",
      source: "Sales plan",
      situation: "Sales plans 600 installations a month next year, up from 400. There are 20 installers, each doing about 20 jobs a month, and no hiring is planned.",
      options: [
        { t: "600 is too few installations" },
        { t: "20 installers can do about 400 jobs a month, so 600 sales can't be delivered", right: true },
        { t: "Installations don't need installers" },
      ],
      why: "20 × 20 = 400 jobs a month. Selling 600 means a growing queue, late installations and cancellations unless about 10 more installers are hired.",
      lesson: "fc-capacity",
    },
    {
      id: "stock",
      source: "Product launch",
      situation: "The launch plan forecasts 50,000 units in the first quarter. The supplier can deliver 15,000 units a quarter, and the next supplier needs six months to qualify.",
      options: [
        { t: "The forecast is too low" },
        { t: "It holds up: demand is what matters" },
        { t: "Supply caps sales at about 15,000 this quarter, whatever the demand", right: true },
      ],
      why: "You can't sell what you can't get. Revenue for the quarter is capped by the 15,000 units, so plan sales, marketing and cash around that.",
      lesson: "fc-capacity",
    },
    {
      id: "sound-forecast",
      source: "Demand plan",
      situation: "Next year's demand forecast: last year's monthly sales by month (so the season is built in), plus 6% (the average of the last three years), with a range of 2% to 9%. Production capacity was checked against the busiest month.",
      options: [
        { t: "It needs a single number, not a range" },
        { t: "It should use December for every month" },
        { t: "It should assume 30% growth to be ambitious" },
      ],
      why: "History by month, a growth rate from three years, a range, and capacity checked: there's nothing to fix. Compare it with actual sales each month.",
      lesson: "fc-holds",
    },
  ],
};

export default GAME;
