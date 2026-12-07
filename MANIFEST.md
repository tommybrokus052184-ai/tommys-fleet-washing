# Tommy's Fleet Washing — v1 package manifest

Keep the project folder structure intact when archiving or handing off the website.

## Public website

- `index.html` — root redirect to the public site under `app/`.
- `app/index.html` — public landing page and quote request.
- `app/service-builder.html` — responsive multi-vehicle estimate builder with optional VIN format checks and print output.
- `app/css/styles.css` — public site styles.
- `app/css/service-builder.css` — estimate builder styles.
- `app/js/business-config.js` — central business identity and contact configuration.
- `app/js/service-builder-nav.js` — adds a link to the builder in the existing site navigation.
- `app/js/pricing-data.js` — editable package, vehicle, service, discount, and fee configuration.
- `app/js/pricing-calculator.js` — existing public-site calculator logic.
- `app/js/service-builder.js` — multi-vehicle estimator, VIN format validation, and print behavior.
- `app/schedule.html` — unlinked internal browser-only demo; not a production customer system.

## Project and quality files

- `README.md` — project overview and local test instructions.
- `DEPLOYMENT.md` — GitHub Pages publishing and verification.
- `SECURITY.md` — security policy and handling expectations.
- `package.json` and `package-lock.json` — browser test dependencies.
- `qa/` — Playwright browser verification tests.
- `.github/workflows/` — automated quality checks.
- `config/`, `docs/`, `migrations/`, `readiness/`, `scripts/`, `tests/`, `android-technician/`, `ios/`, `observability/` — existing project materials; retain these folders in a complete repository archive.

## Security and pricing notes

The VIN check verifies only 17-character formatting (I, O, and Q are excluded); it is not a VIN decoder or vehicle lookup. Proposed prices are editable estimates, not externally verified rates or guaranteed quotes. Optional-service prices are intentionally unset until Tommy supplies approved amounts.

Never package or publish secrets or private customer/payment data. See `SECURITY.md`.
