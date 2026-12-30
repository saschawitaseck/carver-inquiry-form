# Publish Carver Inquiry Reader on the Google Workspace Marketplace

Do these steps yourself. This repository does not create the Cloud project, deploy the add-on, or submit the listing.

Guidelines used while building the add-on:

- https://developers.google.com/workspace/marketplace/how-to-publish
- https://developers.google.com/workspace/marketplace/about-app-review
- https://developers.google.com/workspace/marketplace/create-listing
- https://developers.google.com/workspace/add-ons/concepts/workspace-scopes
- https://developers.google.com/apps-script/manifest/allowlist-url

## Replace the placeholders

Do this before the versioned deployment that review will install.

1. Host `assets/icon-128.png` and put the public image URL in `appsscript.json` as `addOns.common.logoUrl`. Marketplace review expects a Workspace add-on logo URL to start with `https://lh3.googleusercontent.com/`. The current value, `https://lh3.googleusercontent.com/carver-inquiry-reader-logo`, is a placeholder and will not load.
2. Decide the Carver inquiry webhook prefix. It must be HTTPS, include the full domain, and include a non-empty path, for example `https://inquiries.example.com/carver/`.
3. Put that prefix in `urlFetchWhitelist` in `appsscript.json`.
4. Put the same prefix in `CARVER_WEBHOOK_PREFIX` in `Webhook.gs`.
5. Run `npm test` and `npm run lint`.

Gmail add-on review does not allow a wildcard in the fetch allowlist. The owner can save only a URL that starts with the published prefix. Leave the webhook blank to use the add-on without Carver.

## Apps Script project

1. Create a Google Cloud project.
2. Create an Apps Script project and copy in `Parser.gs`, `Webhook.gs`, `Cards.gs`, `Code.gs`, and `appsscript.json`. Show the manifest in Project Settings if it is hidden.
3. Confirm the OAuth scopes in the manifest are exactly:
   - `https://www.googleapis.com/auth/gmail.addons.execute`
   - `https://www.googleapis.com/auth/gmail.addons.current.message.readonly`
   - `https://www.googleapis.com/auth/script.external_request`
4. Install a test deployment and open Gmail. Confirm the homepage card, Preview a sample inquiry, and the card for a real customer inquiry.
5. Create a versioned deployment and copy the deployment ID.

## OAuth consent and verification

1. In the Cloud project, open the OAuth consent screen.
2. Set the user type to External. A public Marketplace listing cannot use Internal.
3. Set the app name to `Carver Inquiry Reader`. The Marketplace name, the consent screen name, and the manifest name must match.
4. Add the same three scopes listed above. Do not add broader Gmail scopes.
5. Add the privacy policy, terms, and homepage URLs. Drafts are in [PRIVACY.md](PRIVACY.md), [TERMS.md](TERMS.md), and [SUPPORT.md](SUPPORT.md). Host them before you submit.
6. Publish the consent screen. `gmail.addons.current.message.readonly` is a sensitive scope, so submit the app for OAuth verification and wait for approval before the Marketplace listing can be approved.
7. Set the publishing status to In production. A Testing status is a common rejection.

## Marketplace SDK

1. Enable the Google Workspace Marketplace SDK. Enable the SDK, not the Marketplace API.
2. Open App Configuration.
3. Set visibility to Public. This choice cannot be changed later.
4. Set installation to Individual + Admin Install.
5. Add the Google Workspace add-on integration and paste the deployment ID.
6. Paste the same three OAuth scopes.
7. Developer name: Sascha Witaseck
8. Choose trader or non-trader to match how you offer the add-on. A trader must enter a mailing address.
9. Save the configuration.

## Store listing

| Field | Value |
| --- | --- |
| Application name | Carver Inquiry Reader |
| Short description | Read the open Gmail message and lay out the service, date, party size or quantity, budget, and contact details. |
| Category | Productivity, or the closest current category for email tools |
| Pricing | Free of charge |
| Icons | `assets/icon-32.png` and `assets/icon-128.png` |
| Card banner | `assets/card-banner-220x140.png` |
| Terms of service | The hosted terms URL |
| Privacy policy | The hosted privacy URL |
| Support | The hosted support URL |

Detailed description:

Carver Inquiry Reader opens beside a Gmail message and lays out the inquiry details it can read: contact name, email, service wanted, preferred date, party size or quantity, and budget. If a field is missing, the card says so. The owner can copy a short summary. The add-on works without a Carver account. If the owner saves a Carver webhook in Settings, Send to Carver posts only the details shown on the card. The add-on reads the open message only. It does not send mail or change the message.

Upload at least one screenshot of the add-on card in Gmail, preferably 1280×800. Capture the sample inquiry card and the settings card on the account that review will use.

## What a reviewer can test without Carver

1. Install the add-on.
2. Open the homepage card and choose Preview a sample inquiry. The card shows Lena Ortiz, haircut and color, 2027-04-18, and $180.
3. Open a real message that asks for a service and a date, such as a salon appointment, a repair quote, a photo session, or a hall rental. The card lays out the fields it finds.
4. Open a newsletter. The card says no inquiry was found.
5. Leave Settings blank. Send to Carver stays hidden, and the summary still works.

## Review notes to paste

The add-on reads only the open message. Carver forwarding is off until the user saves a webhook that matches the published HTTPS prefix. No test account is required for the reading flow. If you want review to exercise Send to Carver, provide a webhook under that prefix that accepts the JSON body and returns HTTP 200.
