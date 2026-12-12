// Star Schema Builder: a business process, its columns and a star of
// tables. Place each column in the fact table, a dimension, or leave it
// out; then the model is tested against the questions the business asks.
// cols: [name, example, right table indices, lesson, why]. The last
// choice, after the tables, is "Leave out" (index = tables.length).
// Made-up companies.

export const STAR_LESSONS = {
  "sb-measure": {
    game: "star-builder",
    title: "Numbers you add up go in the fact",
    summary:
      "Quantity, amount, minutes, cost: the things you sum or average belong in the fact table, one value per row at the fact's grain.",
    defend: "Ask 'would I SUM this?' If yes, it's a measure in the fact.",
  },
  "sb-describe": {
    game: "star-builder",
    title: "Descriptions go in dimensions",
    summary:
      "Names, categories, cities and types describe a thing. Put them in that thing's dimension once, instead of repeating them on every fact row, so a rename happens in one place.",
    defend: "Group descriptive columns by what they describe: the customer, the product, the place.",
  },
  "sb-date": {
    game: "star-builder",
    title: "Dates get their own dimension",
    summary:
      "Month, quarter, weekday and holiday flags all hang off a date. A date dimension holds them, so every report groups by the same calendar (and the same financial year).",
    defend: "Keep the date key in the fact; put month, quarter and weekday in the date dimension.",
  },
  "sb-grain": {
    game: "star-builder",
    title: "Don't mix grains in one fact",
    summary:
      "A value recorded once per order (a delivery fee) doesn't belong on a table with one row per order line: summing it counts it once per line. Leave it out of this fact, or give it a fact of its own.",
    defend: "State the fact's grain in one sentence, and check each measure is recorded at exactly that grain.",
  },
  "sb-key": {
    game: "star-builder",
    title: "The fact holds keys, not copies",
    summary:
      "Each fact row points at its customer, product and date with a key. Attributes travel through the key, so the fact stays narrow and correct when a customer moves city.",
    defend: "One key column per dimension in the fact; everything else about the dimension lives in it.",
  },
};

export const SCENARIOS = [
  {
    id: "retail-lines",
    process: "Store sales at a home-furnishing chain",
    grain: "One row per product on a receipt (a receipt line).",
    tables: ["Sales (fact)", "Product", "Store", "Date"],
    cols: [
      ["quantity", "2", [0], "sb-measure", "Summed across lines: a measure."],
      ["line_amount", "RM 358.00", [0], "sb-measure", "Revenue for this line: a measure."],
      ["product_name", "Linen blind 120cm", [1], "sb-describe", "Describes the product."],
      ["product_category", "Blinds", [1], "sb-describe", "Describes the product; reports group by it."],
      ["store_city", "Penang", [2], "sb-describe", "Describes the store."],
      ["month_name", "March", [3], "sb-date", "Comes from the date: date dimension."],
      ["product_key", "P-1042", [0], "sb-key", "The fact's pointer to the product."],
      ["receipt_delivery_fee", "RM 50 (per receipt)", [4], "sb-grain", "Recorded once per receipt, not per line: summing it on lines would count it several times."],
    ],
    questions: [
      { q: "Revenue by product category last month", needs: [1, 3, 5] },
      { q: "Units sold per store city", needs: [0, 4] },
      { q: "Total delivery fees", needs: [7] },
    ],
  },
  {
    id: "support-tickets",
    process: "Customer support tickets",
    grain: "One row per ticket.",
    tables: ["Tickets (fact)", "Customer", "Agent", "Date"],
    cols: [
      ["minutes_to_resolve", "42", [0], "sb-measure", "Averaged and summed: a measure."],
      ["reopened_count", "1", [0], "sb-measure", "Counted per ticket: a measure."],
      ["agent_team", "Billing", [2], "sb-describe", "Describes the agent."],
      ["customer_segment", "Business", [1], "sb-describe", "Describes the customer."],
      ["customer_key", "C-5531", [0], "sb-key", "Pointer to the customer."],
      ["weekday", "Monday", [3], "sb-date", "From the date: date dimension."],
      ["customer_lifetime_spend", "RM 12,400", [1], "sb-grain", "A fact about the customer, not this ticket; on each ticket it would be summed many times. It belongs with the customer."],
    ],
    questions: [
      { q: "Average minutes to resolve by agent team", needs: [0, 2] },
      { q: "Reopened tickets for business customers", needs: [1, 3] },
      { q: "Tickets by weekday", needs: [5] },
    ],
  },
  {
    id: "installs",
    process: "Blind installation jobs",
    grain: "One row per installation job.",
    tables: ["Jobs (fact)", "Installer", "Customer site", "Date"],
    cols: [
      ["hours_on_site", "3.5", [0], "sb-measure", "Summed per installer: a measure."],
      ["blinds_fitted", "6", [0], "sb-measure", "Counted per job: a measure."],
      ["installer_name", "Ravi K.", [1], "sb-describe", "Describes the installer."],
      ["installer_region", "Klang Valley", [1], "sb-describe", "Describes the installer."],
      ["site_type", "Condo", [2], "sb-describe", "Describes the site."],
      ["installer_key", "I-07", [0], "sb-key", "Pointer to the installer."],
      ["quarter", "Q2", [3], "sb-date", "From the date."],
    ],
    questions: [
      { q: "Blinds fitted per hour, by installer", needs: [0, 1, 2] },
      { q: "Hours by region each quarter", needs: [0, 3, 6] },
      { q: "Jobs at condos vs houses", needs: [4] },
    ],
  },
  {
    id: "web-orders",
    process: "Online orders",
    grain: "One row per order line.",
    tables: ["Order lines (fact)", "Customer", "Product", "Date"],
    cols: [
      ["line_revenue", "RM 129.00", [0], "sb-measure", "A measure at line grain."],
      ["discount_amount", "RM 10.00", [0], "sb-measure", "A per-line measure."],
      ["customer_state", "Johor", [1], "sb-describe", "Describes the customer."],
      ["product_colour", "Charcoal", [2], "sb-describe", "Describes the product."],
      ["is_public_holiday", "Yes", [3], "sb-date", "A property of the date."],
      ["order_shipping_cost", "RM 15 (per order)", [4], "sb-grain", "Once per order; on every line it would be counted again."],
      ["date_key", "2026-03-14", [0], "sb-key", "The fact's pointer to the date."],
    ],
    questions: [
      { q: "Revenue by customer state", needs: [0, 2] },
      { q: "Discounts on public holidays", needs: [1, 4, 6] },
      { q: "Best-selling colours", needs: [3] },
    ],
  },
  {
    id: "hotel",
    process: "Hotel room bookings",
    grain: "One row per room per night.",
    tables: ["Room nights (fact)", "Guest", "Room", "Date"],
    cols: [
      ["room_rate", "RM 280", [0], "sb-measure", "Charged per night: a measure."],
      ["room_type", "Deluxe", [2], "sb-describe", "Describes the room."],
      ["guest_country", "Singapore", [1], "sb-describe", "Describes the guest."],
      ["is_weekend", "Yes", [3], "sb-date", "From the date."],
      ["booking_total", "RM 840 (whole stay)", [4], "sb-grain", "Covers the whole stay; on each night it would triple-count a three-night booking."],
      ["room_key", "R-512", [0], "sb-key", "Pointer to the room."],
      ["floor", "5", [2], "sb-describe", "Describes the room."],
    ],
    questions: [
      { q: "Average rate by room type on weekends", needs: [0, 1, 3] },
      { q: "Nights booked by guests from Singapore", needs: [2] },
      { q: "Revenue by floor", needs: [0, 6] },
    ],
  },
  {
    id: "deliveries",
    process: "Truck deliveries",
    grain: "One row per drop-off.",
    tables: ["Drops (fact)", "Driver", "Customer", "Date"],
    cols: [
      ["km_driven", "18.4", [0], "sb-measure", "Summed per route: a measure."],
      ["minutes_late", "12", [0], "sb-measure", "Averaged: a measure."],
      ["driver_licence_class", "E", [1], "sb-describe", "Describes the driver."],
      ["customer_area", "Shah Alam", [2], "sb-describe", "Describes the customer."],
      ["driver_key", "D-21", [0], "sb-key", "Pointer to the driver."],
      ["month", "June", [3], "sb-date", "From the date."],
      ["truck_daily_fuel", "RM 210 (per truck per day)", [4], "sb-grain", "Recorded per truck per day, not per drop. Summing it on drops multiplies it."],
    ],
    questions: [
      { q: "Average minutes late by customer area", needs: [1, 3] },
      { q: "Kilometres per driver per month", needs: [0, 4, 5] },
      { q: "Fuel cost per month", needs: [6] },
    ],
  },
  {
    id: "courses",
    process: "Staff training enrolments",
    grain: "One row per person per course.",
    tables: ["Enrolments (fact)", "Employee", "Course", "Date"],
    cols: [
      ["score", "84", [0], "sb-measure", "Averaged: a measure."],
      ["hours_spent", "3", [0], "sb-measure", "Summed: a measure."],
      ["department", "Finance", [1], "sb-describe", "Describes the employee."],
      ["course_topic", "Data privacy", [2], "sb-describe", "Describes the course."],
      ["course_key", "K-19", [0], "sb-key", "Pointer to the course."],
      ["financial_year", "FY2026", [3], "sb-date", "From the date (and the company's own calendar)."],
      ["course_budget", "RM 6,000 (whole course)", [2, 4], "sb-grain", "A course's budget, not each enrolment's: keep it with the course (or out), never summed on enrolments."],
    ],
    questions: [
      { q: "Average score by department", needs: [0, 2] },
      { q: "Hours spent on data privacy this financial year", needs: [1, 3, 5] },
      { q: "Budget per course", needs: [6] },
    ],
  },
  {
    id: "energy",
    process: "Factory meter readings",
    grain: "One row per meter per hour.",
    tables: ["Readings (fact)", "Meter", "Machine", "Date"],
    cols: [
      ["kwh_used", "41.2", [0], "sb-measure", "Summed: a measure."],
      ["machine_line", "Line 3", [2], "sb-describe", "Describes the machine."],
      ["meter_location", "Hall B", [1], "sb-describe", "Describes the meter."],
      ["meter_key", "M-88", [0], "sb-key", "Pointer to the meter."],
      ["shift", "Night", [3, 0], "sb-date", "Comes from the hour; either a time attribute or a column the fact carries is fine."],
      ["monthly_bill", "RM 52,000 (whole site)", [4], "sb-grain", "The whole site's bill, once a month. On hourly rows it would be counted 720 times per meter."],
    ],
    questions: [
      { q: "kWh by production line", needs: [0, 1] },
      { q: "Night-shift use in Hall B", needs: [0, 2, 4] },
      { q: "The month's electricity bill", needs: [5] },
    ],
  },
];

// Each round's lesson (for takeaways, the daily puzzle and review): the
// grain trap if the round has one, otherwise descriptions vs measures.
for (const s of SCENARIOS) s.lesson = s.cols.some((c) => c[3] === "sb-grain") ? "sb-grain" : "sb-describe";
