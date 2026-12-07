# Tommy's Fleet Washing — v1 website

A mobile-friendly public website for **Tommy's Fleet Washing, Detailing & Metal Polishing Solutions**, serving Iowa, Illinois, and Wisconsin from Dubuque, Iowa. The site includes service information, proposed v1 starting prices, a browser-side preliminary estimate calculator, and a quote request form.

## Website files

- `index.html` — root redirect to the public site.
- `app/index.html` — public website.
- `app/css/styles.css` — site styles.
- `app/js/business-config.js` — central business identity/contact settings.
- `app/js/pricing-calculator.js` — proposed v1 price list and client-side estimate calculator.
- `app/schedule.html` — separate, unlinked internal browser-only demo. It is not password-protected and stores records only in the current browser. Do not use it for real or sensitive customer data.

Prices are proposed v1 starting estimates, not externally verified market rates or guaranteed quotes. Final cost may vary with vehicle condition and size, contamination, oxidation and restoration work, travel, access, equipment, and environmental requirements. Update the pricing file whenever approved prices change.

Quote requests open the visitor's default email app; they are not sent to or stored by a website server.

## Development and tests

This is a static website. The repository includes Playwright browser verification tests.

```bash
npm ci
npx playwright install --with-deps chromium
npm test
```

The **Browser QA** GitHub Actions workflow runs tests on pushes and pull requests.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for the GitHub Pages setup and verification guide. The current repository layout uses the root redirect and publishes the `main` branch root.

## Project package

See [MANIFEST.md](MANIFEST.md) for the ZIP/archive contents and folder structure. Review [SECURITY.md](SECURITY.md) before adding integrations or data.
