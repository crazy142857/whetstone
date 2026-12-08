// Business analytics, hands-on: read a funnel and find where (and why)
// people are lost. Numbers are worked through in each reveal.

const GAME = {
  slug: "funnel",
  name: "Funnel Fixer",
  pillar: "business",
  blurb:
    "Online orders fell a third and nobody knows why. Read the funnel step by step, split it by device, check the tracking, and find the leak worth fixing first.",
  intro:
    "A funnel counts people at each step from visit to purchase. It's the quickest way to find where a business loses customers, and easy to misread: the lowest rate isn't always the problem, a mix change can look like a leak, and tracking bugs look like behaviour. Each round is a funnel. Find the real story.",
  how: [
    "Each round: a funnel table and a question about it.",
    "Pick the step, segment or explanation the numbers support.",
    "100 points for the right call. The reveal works through the numbers.",
  ],
  question: "Where's the problem?",
  lessons: {
    "step-history": {
      title: "Compare each step with its own history",
      summary:
        "Some steps are always leaky: most people who view a product never add it to a cart. The step to investigate is the one whose rate changed, not the one with the lowest rate.",
      defend: "Put this period's step rates next to last period's (or last year's) and look for the step that moved.",
    },
    "funnel-mix": {
      title: "Traffic mix moves the total",
      summary:
        "Phones convert worse than desktops, and new campaigns bring browsers who buy less. More of that traffic lowers overall conversion even when every group behaves exactly as before.",
      defend: "Split the funnel by device, channel and new versus returning before deciding a step got worse.",
    },
    "funnel-segment": {
      title: "A leak can hide in one segment",
      summary:
        "When one browser, app version or payment method breaks, the overall rate dips a little while that segment drops to almost nothing.",
      defend: "When a step's rate falls, break it down by device, app version, browser and payment method to find where it fell.",
    },
    "funnel-tracking": {
      title: "Check the tracking before the customers",
      summary:
        "An event that fires twice, stops firing, or gets blocked by ad blockers changes the funnel without anyone's behaviour changing. Sudden jumps right after a site release are a warning sign.",
      defend: "Check releases and tagging changes first, and reconcile the final step against backend orders.",
    },
    "funnel-lag": {
      title: "Give the funnel time to finish",
      summary:
        "Some steps take days or weeks (trial to paid, quote to order). Recent groups haven't had time to convert, so their rate always looks low.",
      defend: "Compare groups after the same amount of time (conversion within 14 days), or wait until the window has passed.",
    },
    "funnel-value": {
      title: "Fix the leak worth the most",
      summary:
        "The biggest drop in people isn't always the most valuable fix. What matters is how many extra purchases a realistic improvement would produce at the end.",
      defend: "For each candidate fix, estimate the extra purchases it would bring through the steps that follow, and start with the largest.",
    },
  },
  scenarios: [
    {
      id: "checkout-broke",
      source: "Online sales fell by a third",
      situation: "Online orders fell from 3,400 to 1,200 this month. Visits were flat.",
      table: {
        columns: ["step", "last month", "this month"],
        rows: [
          ["Visits", "50,000", "50,000"],
          ["Viewed a product", "30,500", "30,000"],
          ["Added to cart", "6,100", "6,000"],
          ["Started checkout", "4,880", "4,800"],
          ["Paid", "3,400", "1,200"],
        ],
      },
      options: [
        { t: "Viewing to cart: only 20% add something" },
        { t: "Checkout to paid: it fell from about 70% to 25%", right: true },
        { t: "Visits: traffic needs to grow" },
      ],
      why: "Every step up to checkout is unchanged (view to cart is 20% both months). Checkout to paid went from 3,400 / 4,880 = 70% to 1,200 / 4,800 = 25%. Something broke in payment; that's where to look.",
      lesson: "step-history",
    },
    {
      id: "mobile-mix",
      source: "Conversion review",
      situation: "Overall conversion fell from 2.5% to 1.9%. The head of e-commerce wants a site redesign.",
      table: {
        columns: ["device", "last month visits", "orders", "this month visits", "orders"],
        rows: [
          ["Desktop", "20,000", "800", "15,000", "600"],
          ["Mobile", "20,000", "200", "35,000", "350"],
        ],
      },
      options: [
        { t: "Both devices are converting worse" },
        { t: "Mobile is broken" },
        { t: "Nothing changed per device: more of the traffic is mobile, which always converts lower", right: true },
      ],
      why: "Desktop converts 4% both months (800 / 20,000 and 600 / 15,000), mobile 1% both months. Overall fell from 1,000 / 40,000 = 2.5% to 950 / 50,000 = 1.9% because mobile went from half the visits to 70%. Improving mobile may be worth it, but nothing broke.",
      lesson: "funnel-mix",
    },
    {
      id: "ios-update",
      source: "App funnel",
      situation: "In-app payment success dipped from 71% to 58% overall after Tuesday's release.",
      table: {
        columns: ["platform", "payments started", "paid"],
        rows: [
          ["Android", "6,200", "4,400"],
          ["iOS (new version)", "2,100", "130"],
          ["iOS (old version)", "1,900", "1,350"],
        ],
      },
      options: [
        { t: "Android is the problem: it has the most failures" },
        { t: "The new iOS version: about 6% of its payments succeed, against 71% elsewhere", right: true },
        { t: "Payments are down a little everywhere" },
      ],
      why: "Android is 4,400 / 6,200 = 71% and old iOS 1,350 / 1,900 = 71%. New iOS is 130 / 2,100 = 6%. The overall dip to (4,400 + 130 + 1,350) / 10,200 = 58% is one broken version, hidden in the total.",
      lesson: "funnel-segment",
    },
    {
      id: "double-fire",
      source: "After the site release",
      situation: "After a release, add-to-cart rate jumped from 20% to 38%, and cart-to-checkout fell from 80% to 42%. Orders are unchanged.",
      options: [
        { t: "The release made products more appealing but checkout harder" },
        { t: "The add-to-cart event is probably firing twice; check the tracking", right: true },
        { t: "Customers are adding more items and abandoning them" },
      ],
      why: "Twice as many \"adds\" with the same checkouts and the same orders is what a duplicated tracking event looks like. Behaviour that really changed would move orders. Check the release's tagging first.",
      lesson: "funnel-tracking",
    },
    {
      id: "adblock",
      source: "Finance vs marketing",
      situation: "Web analytics counts 1,200 purchases this month. The order system recorded 1,450 web orders.",
      options: [
        { t: "Finance is double-counting orders" },
        { t: "250 orders were fraud" },
        { t: "Some browsers block the analytics tag; use backend orders for the final step", right: true },
      ],
      why: "Ad blockers and privacy settings stop analytics tags firing for some visitors, so analytics undercounts. The order system is the truth for purchases; reconcile the funnel's last step to it and read earlier steps as estimates.",
      lesson: "funnel-tracking",
    },
    {
      id: "trial-lag",
      source: "Weekly growth meeting",
      situation: "Trials usually take up to 14 days to convert to paid. Marketing's chart shows this week's trials converting at 3%, against the usual 18%.",
      options: [
        { t: "This week's trials have had at most 7 days; compare conversion within 7 days for every week", right: true },
        { t: "This week's trial users are worse" },
        { t: "The pricing page is broken" },
      ],
      why: "Most of this week's trials haven't reached their decision point yet, so their rate is always low on day 7. Compare all weeks at the same age, or wait 14 days.",
      lesson: "funnel-lag",
    },
    {
      id: "quote-lag",
      source: "B2B sales",
      situation: "Quotes take three to four weeks to become orders. The dashboard shows quote-to-order at 9% for quotes sent this month, 34% for last month's.",
      options: [
        { t: "Sales quality has collapsed" },
        { t: "This month's quotes haven't had time to convert; look again in a month or compare at the same age", right: true },
        { t: "Prices are too high this month" },
      ],
      why: "With a three-to-four-week cycle, most of this month's quotes are still open. Compare months at the same age, such as orders within 30 days of the quote.",
      lesson: "funnel-lag",
    },
    {
      id: "which-fix",
      source: "Planning two fixes",
      situation: "Funnel this month: 30,000 viewed a product, 6,000 added to cart (20%), 4,800 started checkout (80%), 3,360 paid (70%). Each fix below is equally hard. Which brings more orders?",
      options: [
        { t: "Raise view-to-cart from 20% to 22%" },
        { t: "Raise checkout-to-paid from 70% to 80%", right: true },
        { t: "They bring the same" },
      ],
      why: "View-to-cart at 22% gives 6,600 carts, × 80% × 70% = 3,696 paid, 336 more. Checkout-to-paid at 80% gives 4,800 × 80% = 3,840 paid, 480 more. The later step wins because every person there is close to buying.",
      lesson: "funnel-value",
    },
    {
      id: "campaign-mix",
      source: "Campaign launch",
      situation: "A new social campaign doubled visits. Overall conversion fell from 2.0% to 1.1% and the manager blames the website.",
      table: {
        columns: ["source", "visits", "orders"],
        rows: [
          ["Usual channels", "40,000", "800"],
          ["New social campaign", "40,000", "80"],
        ],
      },
      options: [
        { t: "The site got worse for everyone" },
        { t: "Usual channels still convert at 2%; the campaign's visitors convert at 0.2%", right: true },
        { t: "The campaign should be stopped because conversion fell" },
      ],
      why: "800 / 40,000 = 2% for usual channels, unchanged. The campaign brought 80 / 40,000 = 0.2%. Overall 880 / 80,000 = 1.1%. The site is fine; whether the campaign is worth it depends on its 80 orders against its cost.",
      lesson: "funnel-mix",
    },
    {
      id: "fpx-down",
      source: "Payment step",
      situation: "Payment success fell from 82% to 68% on Thursday. Cards and e-wallets look normal.",
      table: {
        columns: ["method", "attempts", "succeeded"],
        rows: [
          ["Card", "1,500", "1,260"],
          ["E-wallet", "800", "660"],
          ["Online banking", "700", "120"],
        ],
      },
      options: [
        { t: "Online banking: 17% succeeded, likely an outage at the gateway or a bank", right: true },
        { t: "Cards: they have the most failures" },
        { t: "Customers changed their minds at payment" },
      ],
      why: "Cards are 1,260 / 1,500 = 84% and e-wallets 660 / 800 = 83%, both normal. Online banking is 120 / 700 = 17%. Overall (1,260 + 660 + 120) / 3,000 = 68%. Call the payment gateway about online banking.",
      lesson: "funnel-segment",
    },
    {
      id: "lowest-rate",
      source: "New analyst's slide",
      situation: "A slide says the biggest problem is product view to cart, because only 19% of viewers add something.",
      table: {
        columns: ["step rate", "last year", "this year"],
        rows: [
          ["View to cart", "19%", "19%"],
          ["Cart to checkout", "81%", "64%"],
          ["Checkout to paid", "71%", "70%"],
        ],
      },
      options: [
        { t: "Right: 19% is the lowest rate" },
        { t: "Checkout to paid, because it's the last step" },
        { t: "Cart to checkout: it fell 17 points while the others held", right: true },
      ],
      why: "View-to-cart is low every year; that's normal browsing. The step that got worse is cart to checkout, from 81% to 64%. That's the change to investigate (a delivery fee shown in the cart, perhaps).",
      lesson: "step-history",
    },
  ],
};

export default GAME;
