window.TFW_PRICING_DATA = Object.freeze({
  currency: "USD",
  taxPercentDefault: 0,
  mobileMinimum: 125,
  serviceTiers: [
    { name: "Essential Wash", price: 125, description: "Starting fleet wash package per vehicle." },
    { name: "Professional Clean", price: 225, description: "Starting professional clean and detail package per vehicle." },
    { name: "Premium Detail", price: 325, description: "Starting premium fleet care package per vehicle." },
    { name: "Restoration", price: 750, description: "Metal polish and restoration work starts at this price; scope and final price require confirmation." }
  ],
  vehicleStyles: [
    "Car / SUV", "Pickup truck", "Motorcycle", "Semi tractor / truck", "Semi trailer", "Straight / work truck", "RV / motorhome / camper", "Boat / marine", "Heavy equipment", "Specialty / fleet vehicle"
  ],
  services: [
    { id: "car-detail", name: "Car / SUV / Pickup Complete Detail", min: 220, max: 295, unit: "vehicle" },
    { id: "tractor-detail", name: "Tractor / Sleeper Complete Detail", min: 325, max: 425, unit: "vehicle" },
    { id: "trailer-wash", name: "Trailer / Dry Van Exterior Wash", min: 85, max: 110, unit: "vehicle" },
    { id: "heavy-equipment", name: "Heavy Equipment Deep Clean", min: 475, max: 475, unit: "vehicle" },
    { id: "boat-detail", name: "Boat Complete Detail", min: 24, max: 24, unit: "foot" },
    { id: "rv-detail", name: "RV Complete Detail", min: 28, max: 28, unit: "foot" },
    { id: "motorcycle-metal", name: "Motorcycle Premium Metal Package", min: 225, max: 225, unit: "vehicle" },
    { id: "metal-polish", name: "Metal Polish Package", min: 750, max: null, unit: "vehicle" }
  ],
  // Add-on prices are intentionally blank: no retail amounts were provided for these services.
  // Enter the agreed per-vehicle amount in the builder or leave it unselected for a custom quote.
  addOns: [
    { id: "engine-bay", name: "Engine-bay cleaning", price: null },
    { id: "paint-protection", name: "Paint protection / wax / sealant", price: null },
    { id: "oxidation", name: "Oxidation correction", price: null },
    { id: "metal-polish-addon", name: "Aluminum / stainless-steel polishing", price: null },
    { id: "heavy-contamination", name: "Heavy contamination / special cleanup", price: null }
  ],
  fleetDiscountOptions: [0, 5, 10, 15],
  recurringDiscounts: [
    { id: "none", label: "One-time service", percent: 0 },
    { id: "weekly", label: "Weekly", percent: 10 },
    { id: "biweekly", label: "Biweekly", percent: 8 },
    { id: "monthly", label: "Monthly", percent: 5 }
  ],
  maximumCombinedDiscountPercent: 15,
  travelFee: { min: 0, max: 150 },
  notice: "Proposed v1 preliminary pricing only; these figures are not externally verified market rates or guaranteed quotes. Vehicle condition, heavy contamination, oxidation or restoration, travel, equipment size, access, and environmental requirements can materially change labor and final price. Confirm scope and price with Tommy before booking."
});
