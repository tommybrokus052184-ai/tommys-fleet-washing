(() => {
  const pricing = window.TFW_PRICING_DATA;
  const form = document.querySelector("#builderForm");
  if (!pricing || !form) return;

  const money = amount => new Intl.NumberFormat("en-US", { style: "currency", currency: pricing.currency, maximumFractionDigits: 2 }).format(amount);
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
  const vehicleList = document.querySelector("#vehicleList");
  let nextVehicleId = 0;

  document.querySelector("#serviceTiers").innerHTML = pricing.serviceTiers.map(tier => `<article class="tier-card"><h3>${escapeHtml(tier.name)}</h3><strong>${tier.name === "Restoration" ? "From " : "Starting at "}${money(tier.price)} / unit</strong><p>${escapeHtml(tier.description)}</p></article>`).join("");
  document.querySelector("#builderNotice").textContent = pricing.notice;
  document.querySelector("#fleetDiscount").insertAdjacentHTML("beforeend", pricing.fleetDiscountOptions.filter(value => value > 0).map(value => `<option value="${value}">${value}%</option>`).join(""));
  document.querySelector("#recurringDiscount").insertAdjacentHTML("beforeend", pricing.recurringDiscounts.map(item => `<option value="${item.id}">${item.label}${item.percent ? ` — ${item.percent}% off` : ""}</option>`).join(""));

  function addVehicle() {
    const id = ++nextVehicleId;
    const card = document.createElement("fieldset");
    card.className = "vehicle-card";
    card.dataset.vehicleId = String(id);
    card.innerHTML = `
      <legend>Vehicle <span data-vehicle-number>${id}</span></legend>
      <button class="remove-vehicle" type="button" aria-label="Remove vehicle ${id}">Remove</button>
      <div class="vehicle-fields">
        <label>Vehicle style<select data-field="style">${pricing.vehicleStyles.map(style => `<option>${escapeHtml(style)}</option>`).join("")}</select></label>
        <label>Unit / asset number<input data-field="unit" type="text" maxlength="60" placeholder="Optional unit number"></label>
        <label>VIN (optional)<input data-field="vin" type="text" maxlength="17" autocomplete="off" autocapitalize="characters" placeholder="17 characters" aria-describedby="vin-help-${id}"><small id="vin-help-${id}" class="vin-status">Format check only; no online VIN lookup.</small></label>
        <label>Service<select data-field="service" required>${pricing.services.map(service => `<option value="${service.id}">${escapeHtml(service.name)}${service.max === null ? " (starting at)" : ""}</option>`).join("")}</select></label>
        <label>Quantity<input data-field="quantity" type="number" min="1" step="1" value="1" required></label>
        <label data-length-wrap hidden>Length (feet)<input data-field="length" type="number" min="1" step="0.5" value="1"></label>
        <label>Condition<select data-field="condition"><option>Normal</option><option>Light</option><option>Moderate</option><option>Heavy</option></select></label>
        <label>Condition adjustment (%)<input data-field="conditionAdjustment" type="number" min="0" max="100" step="1" value="0"></label>
        <label>Vehicle-style adjustment (%)<input data-field="styleAdjustment" type="number" min="-100" max="100" step="1" value="0"></label>
      </div>
      <div class="addons"><h4>Optional services — enter the agreed per-vehicle price</h4>
        ${pricing.addOns.map(addon => `<label class="addon-row"><input data-addon="${addon.id}" type="checkbox"><span>${escapeHtml(addon.name)}</span><span class="addon-price"><span>$</span><input data-addon-price="${addon.id}" type="number" min="0" step="0.01" value="" placeholder="Custom price" disabled aria-label="${escapeHtml(addon.name)} price per vehicle"></span></label>`).join("")}
      </div>
      <p class="vehicle-error" role="status" aria-live="polite"></p>`;
    vehicleList.append(card);
  }

  function getField(card, name) { return card.querySelector(`[data-field="${name}"]`); }
  function updateVin(input) {
    const normalized = input.value.toUpperCase();
    if (input.value !== normalized) input.value = normalized;
    const status = document.querySelector(`#${input.getAttribute("aria-describedby")}`);
    const valid = /^[A-HJ-NPR-Z0-9]{17}$/.test(normalized);
    input.setCustomValidity(normalized && !valid ? "Enter a valid-format 17-character VIN; I, O, and Q are not allowed." : "");
    status.textContent = !normalized ? "Format check only; no online VIN lookup." : valid ? "VIN format looks valid (format only; not decoded)." : "Enter 17 letters/numbers; I, O, and Q are not allowed.";
    status.classList.toggle("is-valid", Boolean(normalized) && valid);
    status.classList.toggle("is-invalid", Boolean(normalized) && !valid);
  }

  vehicleList.addEventListener("input", event => {
    const card = event.target.closest(".vehicle-card");
    if (!card) return;
    if (event.target.matches('[data-field="vin"]')) updateVin(event.target);
    if (event.target.matches("[data-addon]")) {
      const price = card.querySelector(`[data-addon-price="${event.target.dataset.addon}"]`);
      price.disabled = !event.target.checked;
      if (!event.target.checked) price.value = "";
    }
  });
  vehicleList.addEventListener("change", event => {
    const card = event.target.closest(".vehicle-card");
    if (!card) return;
    if (event.target.matches('[data-field="service"]')) {
      const selected = pricing.services.find(service => service.id === event.target.value);
      const wrap = card.querySelector("[data-length-wrap]");
      wrap.hidden = selected?.unit !== "foot";
      getField(card, "length").required = selected?.unit === "foot";
    }
    if (event.target.matches('[data-field="vin"]')) updateVin(event.target);
  });
  vehicleList.addEventListener("click", event => {
    const button = event.target.closest(".remove-vehicle");
    if (!button) return;
    if (vehicleList.children.length === 1) {
      document.querySelector("#builderStatus").textContent = "Keep at least one vehicle in the estimate.";
      return;
    }
    button.closest(".vehicle-card").remove();
    [...vehicleList.children].forEach((card, index) => {
      card.querySelector("[data-vehicle-number]").textContent = index + 1;
      card.querySelector(".remove-vehicle").setAttribute("aria-label", `Remove vehicle ${index + 1}`);
    });
  });
  document.querySelector("#addVehicle").addEventListener("click", addVehicle);
  addVehicle();

  form.addEventListener("submit", event => {
    event.preventDefault();
    const cards = [...vehicleList.querySelectorAll(".vehicle-card")];
    const status = document.querySelector("#builderStatus");
    status.textContent = "";
    for (const card of cards) {
      const vin = getField(card, "vin");
      updateVin(vin);
      if (!card.querySelector("[data-addon]:checked")) continue;
      const missingAddon = [...card.querySelectorAll("[data-addon]:checked")].find(input => {
        const price = card.querySelector(`[data-addon-price="${input.dataset.addon}"]`);
        return price.value === "" || !Number.isFinite(Number(price.value));
      });
      if (missingAddon) {
        status.textContent = "Enter a price for each selected optional service; addon prices are custom and are not preset.";
        card.querySelector(`[data-addon-price="${missingAddon.dataset.addon}"]`).focus();
        return;
      }
      if (!card.reportValidity()) return;
    }
    if (!form.reportValidity()) return;

    const lineItems = [];
    for (const card of cards) {
      const service = pricing.services.find(item => item.id === getField(card, "service").value);
      const quantity = Math.max(1, Number(getField(card, "quantity").value));
      const length = service.unit === "foot" ? Math.max(1, Number(getField(card, "length").value)) : 1;
      const styleAdjust = Number(getField(card, "styleAdjustment").value) || 0;
      const conditionAdjust = Number(getField(card, "conditionAdjustment").value) || 0;
      const multiplier = quantity * length;
      const factor = Math.max(0, 1 + styleAdjust / 100 + conditionAdjust / 100);
      const minimum = service.min * multiplier * factor;
      const maximum = service.max === null ? null : service.max * multiplier * factor;
      const addons = [...card.querySelectorAll("[data-addon]:checked")].reduce((total, input) => total + Number(card.querySelector(`[data-addon-price="${input.dataset.addon}"]`).value) * quantity, 0);
      const asset = getField(card, "unit").value.trim();
      const vin = getField(card, "vin").value.trim();
      const label = `${getField(card, "style").value}${asset ? ` · Unit ${asset}` : ""}${vin ? ` · VIN ${vin}` : ""}`;
      lineItems.push({ label, service: service.name, minimum: minimum + addons, maximum: maximum === null ? null : maximum + addons });
    }

    const lowSubtotal = lineItems.reduce((sum, item) => sum + item.minimum, 0);
    const highSubtotal = lineItems.some(item => item.maximum === null) ? null : lineItems.reduce((sum, item) => sum + item.maximum, 0);
    const recurringPercent = pricing.recurringDiscounts.find(item => item.id === form.elements.recurringDiscount.value)?.percent || 0;
    const fleetPercent = Number(form.elements.fleetDiscount.value) || 0;
    const discountPercent = Math.min(pricing.maximumCombinedDiscountPercent, recurringPercent + fleetPercent);
    const discountFactor = 1 - discountPercent / 100;
    const travel = Math.min(pricing.travelFee.max, Math.max(pricing.travelFee.min, Number(form.elements.travelFee.value) || 0));
    const onsite = form.elements.onsite.checked ? Math.max(0, Number(form.elements.onsiteFee.value) || 0) : 0;
    const taxPercent = Math.max(0, Number(form.elements.taxPercent.value) || 0);
    const lowServices = lowSubtotal * discountFactor;
    const highServices = highSubtotal === null ? null : highSubtotal * discountFactor;
    const lowBeforeTax = Math.max(pricing.mobileMinimum, lowServices + travel + onsite);
    const highBeforeTax = highServices === null ? null : Math.max(pricing.mobileMinimum, highServices + travel + onsite);
    const lowTotal = lowBeforeTax * (1 + taxPercent / 100);
    const highTotal = highBeforeTax === null ? null : highBeforeTax * (1 + taxPercent / 100);

    document.querySelector("#estimateLines").innerHTML = lineItems.map(item => `<li><span><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.service)}</small></span><strong>${item.maximum === null ? `From ${money(item.minimum)}` : item.minimum === item.maximum ? money(item.minimum) : `${money(item.minimum)}–${money(item.maximum)}`}</strong></li>`).join("");
    document.querySelector("#estimateDiscount").textContent = `${discountPercent}%`;
    document.querySelector("#estimateTravel").textContent = money(travel);
    document.querySelector("#estimateOnsite").textContent = money(onsite);
    document.querySelector("#estimateTax").textContent = `${taxPercent}%`;
    document.querySelector("#estimateTotal").textContent = highTotal === null ? `From ${money(lowTotal)}` : lowTotal === highTotal ? money(lowTotal) : `${money(lowTotal)}–${money(highTotal)}`;
    document.querySelector("#estimateResult").hidden = false;
    document.querySelector("#printEstimate").hidden = false;
    status.textContent = "Preliminary estimate calculated. Confirm final scope and price with Tommy.";
  });

  document.querySelector("#printEstimate").addEventListener("click", () => window.print());
})();
