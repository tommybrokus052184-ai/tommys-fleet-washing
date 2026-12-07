# Tommy's Fleet Washing

A mobile-friendly business website for **Tommy's Fleet Washing, Detailing & Metal Polishing Solutions**, serving customers in Iowa, Illinois, and Wisconsin.

The site introduces the services, provides contact information, and lets prospective customers prepare a quote request in their email app.

## Website

- **Business website:** `app/index.html`
- **Main sections:** services, business information, contact details, and quote request form
- **Quote requests:** the form opens the visitor's default email app with the submitted details addressed to the business. It does not submit data to a server.
- **Schedule demo:** `app/schedule.html` is a separate, unlinked demo. It is not password-protected and stores records only in the current browser. Do not use it for sensitive or shared customer data.

## Services represented

- Fleet washing
- Vehicle detailing
- Metal polishing

## Development and tests

This is a static website. The repository includes a Playwright browser verification test.

```bash
npm ci
npx playwright install --with-deps chromium
npm test
```

The **Browser QA** GitHub Actions workflow runs the test on pushes and pull requests.

## Deployment

The site is deployed to GitHub Pages from `app/` when changes are pushed to `main`.

## Repository layout

- `app/` — public website and schedule demo
- `qa/` — browser verification tests
- `.github/workflows/` — automated quality checks

## Contact

For service inquiries, use the contact details on the live website or the quote request form.
