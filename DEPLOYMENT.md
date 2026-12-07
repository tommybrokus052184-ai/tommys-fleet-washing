# GitHub Pages deployment

This repository includes a root `index.html` that forwards visitors to the public site in `app/`. Publish the root of the `main` branch; do not select `/app` as the Pages folder.

## Publish

1. Commit and push your website changes to the configured publishing branch (`main`):

   ```bash
   git add .
   git commit -m "Describe the website update"
   git push origin main
   ```

2. Open the repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then select **Save**.

Repository: https://github.com/tommybrokus052184-ai/tommys-fleet-washing

## Verify

Open the site URL shown in Pages settings and verify the home page, logo/illustration, styling, mobile navigation, package pricing, service builder, VIN format validation, estimates, print output, phone links, and quote form. The builder is at `app/service-builder.html`; the public page links to it from the navigation. The form opens a prefilled email draft and does not submit data to a server.

Run browser tests before publishing:

```bash
npm ci
npx playwright install --with-deps chromium
npm test
```

## Security

This repository and website are public. Do not commit bank/ACH credentials, passwords, API keys, access tokens, customer records, private invoices, customer addresses, or payment-card information. See `SECURITY.md`. Use protected environment secrets and a secure backend for integrations requiring credentials or private customer data.
