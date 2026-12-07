# Tommy's Fleet Washing — v1 package manifest

This manifest describes the files to include when archiving or handing off the website project. Keep the folder structure intact so relative links continue to work.

## Public website

- `index.html` — root redirect to the public site in `app/`.
- `app/index.html` — public landing page, service information, preliminary pricing, estimate calculator, and quote form.
- `app/css/styles.css` — shared website styles and responsive layouts.
- `app/js/business-config.js` — central business identity, contact, service area, and service-model settings.
- `app/js/pricing-calculator.js` — editable v1 pricing and estimate calculator logic.
- `app/schedule.html` — unlinked internal browser-only demo; not a production customer system.

## Project and quality files

- `README.md` — project overview, local test instructions, and project map.
- `DEPLOYMENT.md` — GitHub Pages publishing and verification steps.
- `SECURITY.md` — security policy and handling expectations.
- `package.json` and `package-lock.json` — browser test dependencies.
- `qa/` — Playwright browser verification tests.
- `.github/workflows/` — automated quality checks.
- `config/`, `docs/`, `migrations/`, `readiness/`, `scripts/`, `tests/`, `android-technician/`, `ios/`, `observability/` — existing project materials; retain these folders when archiving the complete repository.

## Branding note

The current header mark and truck illustration are inline HTML/SVG, not separate image files. Replace the placeholder mark with approved logo artwork when available, and update this manifest if assets are added.
