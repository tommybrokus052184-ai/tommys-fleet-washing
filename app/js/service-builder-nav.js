// Expose the separate estimator without duplicating navigation or business markup.
const primaryNavigation = document.querySelector("#siteNavigation");
if (primaryNavigation && !primaryNavigation.querySelector('a[href="service-builder.html"]')) {
  const builderLink = document.createElement("a");
  builderLink.href = "service-builder.html";
  builderLink.textContent = "Service Builder";
  primaryNavigation.insertBefore(builderLink, primaryNavigation.querySelector(".nav-cta"));
}
