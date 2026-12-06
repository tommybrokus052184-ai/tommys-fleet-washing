# Development QA Checklist

Use this checklist for changes to the Tommy's Fleet Washing static app.

## Before review

- [x] Start from a clean browser profile or clear the `tommys-fleet-services` localStorage key.
- [x] Open `app/index.html` through a local static server and verify the public landing page.
- [x] Open `app/schedule.html` directly to verify the separate internal demo schedule.
- [x] Confirm the schedule page is not linked from the public landing page and displays its no-login/browser-storage warning.
- [x] Verify the desktop layout and at least one mobile viewport.
- [x] Confirm browser console output contains no errors.

## Public website

- [x] Verify the tap-to-call number, owner name, service area, and business hours.
- [x] Confirm sample schedule records are absent from the public landing page.
- [x] Confirm contact details fit on mobile without horizontal overflow.

## CRUD

- [x] Run CRUD checks on `app/schedule.html`.
- [x] Create a new service and verify every field renders correctly.
- [x] Reload the page and verify the created service persists.
- [x] Edit a service and verify the changed fields save.
- [x] Cancel an edit and verify the original record is unchanged.
- [x] Delete a service only after confirming the prompt.
- [x] Cancel deletion and verify the record remains.

## Dispatch dashboard

- [x] Confirm Today and Upcoming services are surfaced above the schedule.
- [x] Search by customer and vehicle.
- [x] Filter by status and inclusive date range.
- [x] Confirm schedule order is Today, Upcoming, past services, then Completed.
- [x] Verify dashboard cards display side-by-side on desktop and stack on mobile.

## Dataverse mapping

- [x] Compare app fields with `config/dataverse-mapping.json`.
- [x] Confirm choice values match the app UI.
- [x] Confirm required app fields match the mapped required fields.
- [x] Confirm any future migration preserves the `id` primary key.

## Evidence

- [x] Record general QA results in `qa/qa-evidence.json`.
- [x] Update `qa/metadata-evidence.json` after metadata changes.
- [x] Update `qa/crud-evidence.json` after CRUD behavior changes.
- [x] Update `qa/golden-path-evidence.json` after the primary workflow changes.

Browser verification: Playwright Chromium, 2026-12-06. Desktop viewport: 1280x800. Mobile viewport: 390x844. CRUD and persistence checks passed at both sizes; no browser console or page errors were observed.

Dataverse mapping verification: app record fields, required controls, choice values, text limits, date input, and UUID primary key match `config/dataverse-mapping.json`.

## Automated browser verification

Install dependencies and Chromium, then run the repeatable desktop/mobile CRUD and mapping suite:

```bash
npm ci
npx playwright install chromium
npm test
```

The test starts a temporary local server and checks browser/page errors. GitHub Actions runs the same suite on pushes and pull requests in `.github/workflows/browser-qa.yml`.

## Suggested local server

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173/app/index.html`.

The separate `app/schedule.html` page is an unprotected, browser-local demo—not a secure internal system. It is intentionally not linked from the public website and should not be used for sensitive or shared customer records.
