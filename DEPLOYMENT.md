# GitHub Pages deployment

This repository includes a root `index.html` that forwards visitors to the public site in `app/`. To publish the repository as currently structured, publish the root of the `main` branch; do not select `/app` as the Pages folder.

## Step 1 — Push changes to GitHub

From the project directory, commit and push changes to the configured publishing branch. For this repository, that branch is `main`.

```bash
git add .
git commit -m "Describe the website update"
git push origin main
```

Repository URL: https://github.com/tommybrokus052184-ai/tommys-fleet-washing

## Step 2 — Enable GitHub Pages

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**.
5. Select **Save**.

If Pages is already configured for a different source, verify the existing deployment before changing it.

## Step 3 — Verify the published site

Open the site URL shown in the repository's Pages settings. Confirm:

- The home page loads and forwards to `app/`.
- The inline brand mark and truck illustration render.
- Styles and mobile navigation work at desktop and phone widths.
- Pricing cards and the preliminary estimate calculator work.
- Phone links open the phone app.
- The quote form validates and opens a prefilled email draft.
- Print estimate opens the browser print dialog.

The quote form uses `mailto:`; it does not transmit form data to a server. Verify it with an email app configured on the test device. A server-backed form requires a separately configured secure service.

## Step 4 — Future updates

Make and test changes locally, then commit and push to `main`. GitHub Pages publishes the configured branch automatically. Run the existing browser checks before publishing:

```bash
npm ci
npx playwright install --with-deps chromium
npm test
```

## Security

This is a public repository and website. Never commit bank or ACH credentials, passwords, API keys, access tokens, customer records, private invoices, customer addresses, or payment-card information. See `SECURITY.md` for the repository's security policy. Use protected environment secrets and a secure backend for future integrations that require credentials or private customer information.
