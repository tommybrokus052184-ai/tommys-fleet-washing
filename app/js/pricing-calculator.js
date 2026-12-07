window.TFW_PRICING = Object.freeze({
  version: "Proposed v1",
  currency: "USD",
  estimateLabel: "Preliminary estimate",
  fleetPackages: [
    { name: "Essential Fleet Wash", price: 125, unit: "per vehicle", detail: "Starting price for fleet washing." },
    { name: "Detail Package", price: 225, unit: "per vehicle", detail: "Starting price for professional detailing." },
    { name: "Premium Fleet Care", price: 325, unit: "per vehicle", detail: "Starting price for premium fleet care." },
    { name: "Custom Fleet Program", price: null, unit: "custom pricing", detail: "Recurring service and custom fleet programs are quoted to fit your operation." }
  ],
  services: [
    { id: "car-detail", name: "Car / SUV / Pickup Complete Detail", min: 220, max: 295, unit: "vehicle" },
    { id: "tractor-detail", name: "Tractor / Sleeper Complete Detail", min: 325, max: 425, unit: "vehicle" },
    { id: "trailer-wash", name: "Trailer / Dry Van Exterior Wash", min: 85, max: 110, unit: "vehicle" },
    { id: "heavy-equipment", name: "Heavy Equipment Deep Clean", min: 475, max: 475, unit: "vehicle" },
    { id: "boat-detail", name: "Boat Complete Detail", min: 24, max: 24, unit: "foot" },
    { id: "rv-detail", name: "RV Complete Detail", min: 28, max: 28, unit: "foot" },
    { id: "motorcycle-metal", name: "Motorcycle Premium Metal Package", min: 225, max: 225, unit: "vehicle" },
    { id: "metal-polish", name: "Metal Polish Package", min: 750, max: null, unit: "starting price" }
  ],
  fleetDiscountOptions: [0, 5, 10, 15],
  recurringDiscounts: [
    { id: "none", label: "One-time service", percent: 0 },
    { id: "weekly", label: "Weekly service", percent: 10 },
    { id: "biweekly", label: "Biweekly service", percent: 8 },
    { id: "monthly", label: "Monthly service", percent: 5 }
  ],
  maximumCombinedDiscountPercent: 15,
  mobileMinimum: 125,
  travelCharge: { min: 0, max: 150 },
  assumptions: {
    laborRatePerHour: 45,
    washingMaterialsPerUnit: { min: 3, max: 8 },
    detailingMaterialsPerUnit: { min: 8, max: 20 },
    polishingMaterialsPerUnit: { min: 10, max: 40 },
    overheadPercent: 10,
    targetMarginPercent: { fleet: { min: 45, max: 60 }, retail: { min: 50, max: 70 } },
    approvalRequiredWhen: { marginBelowPercent: 30, discountAbovePercent: 15, priceOverride: true }
  },
  notice: "These are proposed v1 starting prices and preliminary estimates, not externally verified market rates or guaranteed quotes. Heavy contamination, oxidation, polishing or restoration, travel, unusually large equipment, difficult access, and special environmental requirements can materially change labor and final price. Confirm scope and final price with Tommy before booking."
});

const pricing = window.TFW_PRICING;
const money = amount => new Intl.NumberFormat("en-US", { style: "currency", currency: pricing.currency, maximumFractionDigits: 2 }).format(amount);
const packages = document.querySelector("#fleetPackages");
if (packages) {
  packages.innerHTML = pricing.fleetPackages.map(item => `
    <article class="price-card">
      <h3>${item.name}</h3>
      <strong>${item.price === null ? "Custom pricing" : `From ${money(item.price)} / unit`}</strong>
      <p>${item.detail}</p>
    </article>`).join("");
}
const serviceOptions = document.querySelector("#estimateService");
if (serviceOptions) {
  serviceOptions.insertAdjacentHTML("beforeend", pricing.services.map(item =>
    `<option value="${item.id}">${item.name}</option>`).join(""));
}
const frequency = document.querySelector("#estimateFrequency");
if (frequency) {
  frequency.insertAdjacentHTML("beforeend", pricing.recurringDiscounts.map(item =>
    `<option value="${item.id}">${item.label}${item.percent ? ` — ${item.percent}% off` : ""}</option>`).join(""));
}
const fleetDiscount = document.querySelector("#fleetDiscount");
if (fleetDiscount) {
  fleetDiscount.insertAdjacentHTML("beforeend", pricing.fleetDiscountOptions.filter(percent => percent > 0).map(percent =>
    `<option value="${percent}">${percent}%</option>`).join(""));
}

document.querySelector("#estimateForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const selected = pricing.services.find(item => item.id === form.elements.service.value);
  const quantity = Math.max(1, Number.parseInt(form.elements.quantity.value, 10) || 1);
  const feet = selected?.unit === "foot" ? Math.max(1, Number.parseFloat(form.elements.length.value) || 1) : 1;
  if (!selected) return;
  const multiplier = quantity * feet;
  const rawMin = selected.min * multiplier;
  const rawMax = selected.max === null ? null : selected.max * multiplier;
  const recurrence = pricing.recurringDiscounts.find(item => item.id === form.elements.frequency.value)?.percent || 0;
  const fleet = Number(form.elements.fleetDiscount.value) || 0;
  const combined = Math.min(pricing.maximumCombinedDiscountPercent, fleet + recurrence);
  const factor = 1 - combined / 100;
  const result = document.querySelector("#estimateResult");
  result.hidden = false;
  result.querySelector("[data-result-title]").textContent = `${pricing.estimateLabel}: ${selected.name}`;
  result.querySelector("[data-result-amount]").textContent = rawMax === null
    ? `From ${money(rawMin * factor)}`
    : rawMin === rawMax
      ? money(rawMin * factor)
      : `${money(rawMin * factor)}–${money(rawMax * factor)}`;
  result.querySelector("[data-result-detail]").textContent = `${quantity} vehicle${quantity === 1 ? "" : "s"}${selected.unit === "foot" ? ` · ${feet} ft each` : ""} · ${combined}% estimated discount${combined ? " applied" : ""}. Travel, mobile minimum, vehicle condition, and scope may change the final quote.`;
});

document.querySelector("#printEstimate")?.addEventListener("click", () => window.print());
