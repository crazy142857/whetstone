// Business analytics: does each sale actually make money? Margins,
// customer acquisition cost, payback and discounts, with the arithmetic
// worked through in every reveal so a reader can check it.

const GAME = {
  slug: "unit-economics",
  name: "Unit Economics",
  pillar: "business",
  blurb:
    "Revenue is up, so the business is doing well? Work out what one order, one customer and one discount really earn, and spot growth that loses money.",
  intro:
    "Unit economics asks a simple question: when we sell one more, do we make or lose money? Revenue can grow while every order loses a little. Each round gives you a few numbers from a real-looking business decision. Do the sums and pick the call they support.",
  how: [
    "Each round: a short situation, a few figures and a question.",
    "Pick the answer the numbers support. A notepad helps.",
    "100 points for the right call. The reveal shows the working.",
  ],
  question: "What do the numbers say?",
  lessons: {
    "contribution-margin": {
      title: "Price minus every cost of the sale",
      summary:
        "What an order earns is the price minus everything that order costs: the goods, delivery, payment fees, packaging, returns. Gross margin on the product alone can look healthy while the order loses money.",
      defend: "List every cost that grows with one more order and subtract all of them before calling a product profitable.",
    },
    "cac-payback": {
      title: "How long until a customer pays back",
      summary:
        "Customer acquisition cost (CAC) is what you spend to win one customer. Payback is CAC divided by what that customer earns you each month. A long payback ties up cash even when the customer is profitable in the end.",
      defend: "Divide CAC by monthly margin (not monthly revenue) per customer, and compare that with how long customers usually stay.",
    },
    "ltv-honest": {
      title: "Lifetime value on margin, with real churn",
      summary:
        "Lifetime value (LTV) is monthly margin divided by monthly churn. Using revenue instead of margin, or a churn rate from your best customers only, inflates it.",
      defend: "Compute LTV from margin and from the churn of everyone who signed up, then compare it with CAC (3x or more is a common bar).",
    },
    "blended-cac": {
      title: "Blended CAC hides the expensive channel",
      summary:
        "Total marketing spend divided by total new customers mixes free word-of-mouth customers with expensive paid ones. The blended number can look fine while the paid channel loses money on every customer.",
      defend: "Work out CAC per channel, counting only that channel's spend and that channel's customers.",
    },
    "discount-volume": {
      title: "A discount needs a lot more sales",
      summary:
        "A price cut comes straight off the margin. With a thin margin, a 20% discount can need double the orders just to earn the same profit.",
      defend: "Before a discount, compute the extra volume needed: old margin per unit divided by new margin per unit.",
    },
    "fixed-vs-variable": {
      title: "Fixed costs don't grow with each order",
      summary:
        "Rent, salaries and software are fixed: they don't change with one more order. Spreading them across units makes small batches look loss-making when an extra order would still add profit.",
      defend: "To decide on one more order, compare its price with its variable cost. Use fixed costs to decide whether the whole line is worth running.",
    },
  },
  scenarios: [
    {
      id: "free-delivery",
      source: "Weekly trading meeting",
      situation:
        "Sales of a RM40 kettle are booming since free delivery started. The product costs RM24 from the supplier.",
      facts: [
        "Delivery: RM11 per order",
        "Payment fee: 2% of price",
        "Packaging: RM2 per order",
      ],
      options: [
        { t: "Each kettle earns about RM16, a 40% margin" },
        { t: "Each kettle earns about RM2.20: the margin is nearly gone", right: true },
        { t: "Each kettle loses about RM5" },
      ],
      why: "Price 40 minus product 24 minus delivery 11 minus payment fee 0.80 (2% of 40) minus packaging 2 = RM2.20 per order. The 40% figure only counts the product cost. A few returns would turn it into a loss.",
      lesson: "contribution-margin",
    },
    {
      id: "returns-eat-it",
      source: "Fashion category review",
      situation:
        "Dresses sell for RM120 and cost RM50 to make, so the category manager calls them the most profitable line. 30% of dresses come back.",
      facts: [
        "Delivery out: RM8 per order",
        "A return costs RM15 (collection and checking), and the dress can be resold",
        "Payment fees are refunded on returns, so ignore them",
      ],
      question: "Per order placed (kept or returned), what does the line earn?",
      options: [
        { t: "About RM70: price minus cost" },
        { t: "About RM36", right: true },
        { t: "About RM62" },
      ],
      why: "Kept orders (70%) earn 120 - 50 - 8 = 62. Returned orders (30%) earn nothing on the sale and cost 8 delivery + 15 return = 23. Per order: 0.7 x 62 - 0.3 x 23 = 43.40 - 6.90 = RM36.50. Still positive, but about half the RM70 headline.",
      lesson: "contribution-margin",
    },
    {
      id: "payback-months",
      source: "Subscription box growth plan",
      situation:
        "Marketing wants to double ad spend. It costs RM180 in ads to win one subscriber. Subscribers pay RM60 a month, and each box costs RM45 to make and send.",
      question: "How long until a new subscriber pays back what it cost to win them?",
      options: [
        { t: "3 months" },
        { t: "12 months", right: true },
        { t: "4 months" },
      ],
      why: "Monthly margin is 60 - 45 = RM15. Payback is 180 / 15 = 12 months. Dividing by revenue (180 / 60 = 3) ignores the cost of the box. If most subscribers leave within a year, doubling spend loses money.",
      lesson: "cac-payback",
    },
    {
      id: "ltv-revenue",
      source: "Investor slide",
      situation:
        "The deck says: 'LTV RM1,200 vs CAC RM400, a 3:1 ratio.' LTV was worked out as RM50 monthly revenue / 4.2% churn.",
      facts: [
        "Gross margin on that RM50 is 40%",
        "The 4.2% churn is measured on customers who have stayed over a year",
        "Churn across everyone who signed up is 8% a month",
      ],
      question: "What's a fairer LTV to put against the RM400 CAC?",
      options: [
        { t: "About RM1,200: the slide is right" },
        { t: "About RM480" },
        { t: "About RM250, so the ratio is under 1", right: true },
      ],
      why: "Use margin and everyone's churn: monthly margin is 0.4 x 50 = RM20, and 20 / 0.08 = RM250. That's less than the RM400 it costs to win a customer. (RM480 is margin with the loyal customers' churn, 20 / 0.042, which still flatters it.)",
      lesson: "ltv-honest",
    },
    {
      id: "blended",
      source: "Quarterly marketing report",
      situation:
        "Marketing reports a blended CAC of RM50 and asks to scale paid social. Last quarter:",
      table: {
        columns: ["channel", "spend", "new customers"],
        rows: [
          ["Referrals and organic", "RM0", "1,600"],
          ["Search ads", "RM40,000", "300"],
          ["Paid social", "RM60,000", "100"],
        ],
      },
      facts: ["Each customer earns about RM300 of margin over their life"],
      options: [
        { t: "Scale paid social: RM50 is well below RM300" },
        { t: "Don't scale paid social: each of its customers costs RM600", right: true },
        { t: "Cut search ads: it has the largest spend after paid social" },
      ],
      why: "Blended: 100,000 / 2,000 = RM50. But paid social is 60,000 / 100 = RM600 per customer against RM300 of margin, so each one loses RM300. Search is 40,000 / 300 = RM133, which pays back. The free referrals hide the problem.",
      lesson: "blended-cac",
    },
    {
      id: "twenty-off",
      source: "Promotions planning",
      situation:
        "A lunch set sells for RM20 and costs RM15 to make and serve. The promotions team wants 20% off for a month: 'it'll bring in lots more orders'.",
      question: "How many more orders does the discount need just to earn the same profit?",
      options: [
        { t: "About 20% more" },
        { t: "About 25% more" },
        { t: "Five times as many: margin falls from RM5 to RM1", right: true },
      ],
      why: "Today each set earns 20 - 15 = RM5. At 20% off the price is RM16, so it earns 16 - 15 = RM1. To earn the same total you need 5 / 1 = 5 times the orders. The thinner the margin, the more a discount costs.",
      lesson: "discount-volume",
    },
    {
      id: "fat-margin-discount",
      source: "Software pricing",
      situation:
        "A software add-on sells for RM100 a month. Serving one more customer costs about RM10 a month. Sales wants 20% off for annual plans.",
      question: "How many more customers does the discount need to earn the same?",
      options: [
        { t: "About 29% more", right: true },
        { t: "Five times as many" },
        { t: "About 20% more" },
      ],
      why: "Margin goes from 100 - 10 = RM90 to 80 - 10 = RM70. Needed: 90 / 70 = 1.29, so about 29% more customers. Same 20% discount as a thin-margin product, a much smaller hurdle (and annual plans may also cut churn).",
      lesson: "discount-volume",
    },
    {
      id: "small-order",
      source: "Factory sales desk",
      situation:
        "A customer offers RM9 a unit for 2,000 extra units next month. The usual price is RM14. Finance says each unit costs RM11, so it's a loss.",
      facts: [
        "The RM11 is RM6 of materials and labour per unit, plus RM5 of rent and salaries spread over this year's units",
        "The factory has spare capacity next month",
        "Other customers won't hear about the price",
      ],
      options: [
        { t: "Decline: RM9 is below the RM11 cost" },
        { t: "Accept: each unit adds RM3, about RM6,000 in total", right: true },
        { t: "Accept, but it only breaks even" },
      ],
      why: "Rent and salaries are paid whether or not this order happens. The extra cost is the variable RM6, so each unit adds 9 - 6 = RM3 and 2,000 units add RM6,000. With spare capacity and no knock-on to other prices, it's worth taking.",
      lesson: "fixed-vs-variable",
    },
    {
      id: "close-the-line",
      source: "Annual review",
      situation:
        "A product line earned RM120,000 of contribution (price minus variable costs) last year. Its own fixed costs (a dedicated team and machine lease) were RM150,000. Shared head-office costs allocated to it were RM40,000.",
      question: "If the line closes, what happens to profit?",
      options: [
        { t: "Profit rises by RM70,000" },
        { t: "Profit rises by RM30,000", right: true },
        { t: "Profit falls by RM120,000" },
      ],
      why: "Closing saves the line's own fixed costs (RM150,000) and loses its contribution (RM120,000): +RM30,000. The RM40,000 of head-office costs stays and gets spread over the other lines, so it doesn't count. Counting it (120 - 150 - 40 = -70) overstates the gain.",
      lesson: "fixed-vs-variable",
    },
    {
      id: "growth-loses",
      source: "Board update",
      situation:
        "Revenue grew 50% this quarter, from RM2.0m to RM3.0m. The CEO calls it the best quarter yet.",
      table: {
        columns: ["", "last quarter", "this quarter"],
        rows: [
          ["Orders", "40,000", "75,000"],
          ["Average order", "RM50", "RM40"],
          ["Variable cost per order", "RM38", "RM38"],
        ],
      },
      question: "What happened to total contribution?",
      options: [
        { t: "It grew about 50%, like revenue" },
        { t: "It fell from RM480,000 to RM150,000", right: true },
        { t: "It stayed about the same" },
      ],
      why: "Last quarter: 40,000 x (50 - 38) = RM480,000. This quarter: 75,000 x (40 - 38) = RM150,000. Smaller orders at the same cost per order wiped out most of the margin. Revenue growth said nothing about this.",
      lesson: "contribution-margin",
    },
    {
      id: "churn-payback",
      source: "Gym membership campaign",
      situation:
        "A campaign wins members at RM240 each. Members pay RM100 a month, and each costs RM40 a month to serve. Half of campaign members cancel after 3 months; the rest stay a year.",
      question: "Does the average campaign member pay back their RM240?",
      options: [
        { t: "Yes: the average member earns RM450 of margin", right: true },
        { t: "No: payback is 4 months and half leave at 3" },
        { t: "Yes: 2.4 months of fees covers it" },
      ],
      why: "Margin is 100 - 40 = RM60 a month, so payback is 240 / 60 = 4 months. Leavers earn 3 x 60 = 180 (a RM60 loss each); stayers earn 12 x 60 = 720. Average: (180 + 720) / 2 = RM450, above 240. It pays back overall, even though each early leaver loses money.",
      lesson: "cac-payback",
    },
  ],
};

export default GAME;
