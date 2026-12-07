window.TFW_BUSINESS = Object.freeze({
  name: "Tommy's Fleet Washing",
  fullName: "Tommy's Fleet Washing, Detailing & Metal Polishing Solutions",
  owner: "Tommy Brokus",
  ownerLabel: "Owner / Operator",
  city: "Dubuque",
  state: "Iowa",
  postalCode: "52001",
  phoneDisplay: "563-235-9136",
  phoneLink: "+15632359136",
  email: "tommybrokus052184@gmail.com",
  serviceArea: ["Iowa", "Illinois", "Wisconsin"],
  serviceModels: ["Mobile onsite", "Shop-based"],
  services: [
    "Fleet washing",
    "Interior and exterior detailing",
    "Aluminum and stainless-steel polishing",
    "Paint protection, wax, and sealant",
    "Engine-bay cleaning",
    "Oxidation correction",
    "Recurring and custom fleet programs"
  ],
  brand: {
    navy: "#0C3A5B",
    blue: "#177FBF",
    silver: "#D9D9D9",
    white: "#FFFFFF"
  }
});

// Fill business identity from this single configuration source.
for (const element of document.querySelectorAll("[data-business]") ) {
  const key = element.dataset.business;
  const value = window.TFW_BUSINESS[key];
  if (typeof value === "string") element.textContent = value;
}
for (const element of document.querySelectorAll("[data-business-phone]") ) {
  element.href = `tel:${window.TFW_BUSINESS.phoneLink}`;
  element.textContent = window.TFW_BUSINESS.phoneDisplay;
}
for (const element of document.querySelectorAll("[data-business-email]") ) {
  element.href = `mailto:${window.TFW_BUSINESS.email}`;
  element.textContent = window.TFW_BUSINESS.email;
}

const menuButton = document.querySelector("#menuToggle");
const navigation = document.querySelector("#siteNavigation");
menuButton?.addEventListener("click", () => {
  const expanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!expanded));
  navigation.classList.toggle("is-open", !expanded);
});
navigation?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  menuButton?.setAttribute("aria-expanded", "false");
  navigation.classList.remove("is-open");
}));

document.querySelector("#quoteForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = `Quote request: ${data.get("service")}`;
  const body = [
    `Hello ${window.TFW_BUSINESS.owner},`,
    "",
    "I would like to request a quote.",
    "",
    `Name: ${data.get("name")}`,
    `Phone: ${data.get("phone")}`,
    `Email: ${data.get("email")}`,
    `Service: ${data.get("service")}`,
    "",
    "Vehicle and location details:",
    data.get("details")
  ].join("\n");
  document.querySelector("#quoteStatus").textContent = "Opening your email app...";
  window.location.href = `mailto:${window.TFW_BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
