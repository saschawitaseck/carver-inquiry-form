# List Carver Inquiry Form in the App Market

Do these steps yourself. This repository does not release or submit the app.

Guidelines used while building the app:

- https://dev.wix.com/docs/build-apps/launch-your-app/about-launching-apps
- https://dev.wix.com/docs/build-apps/launch-your-app/app-distribution/app-market-guidelines
- https://dev.wix.com/docs/build-apps/launch-your-app/app-distribution/common-reasons-for-app-rejection
- https://dev.wix.com/docs/build-apps/launch-your-app/market-listing/add-your-app-info
- https://dev.wix.com/docs/build-apps/launch-your-app/market-listing/add-your-media

## Register the app

1. Use Node.js 24.22.1 or newer.
2. Sign in to a developer account.
3. From `packages/wix`, create the app record. The create command registers the app and writes the real app ID. If you run it in a new folder, copy that folder's `wix.config.mjs` values back into this package:

```bash
npm create @wix/new@latest -- app --app-name "Carver Inquiry Form"
```

4. In this package's `wix.config.mjs`, replace the placeholder app ID `00000000-0000-4000-8000-000000000001` with the registered app ID.
5. If the CLI assigns a namespace other than `@carver/inquiry-form`, update the three collection IDs in `src/lib/collections.ts` to match. The namespace cannot be changed later.
6. Run `npm install`, `npm test`, and `npm run lint`.
7. Run `npx wix env pull`, then `npx wix app build`.
8. Install the app on a development site that has the CMS. Release a major version, because the first data-collections release creates the collections:

```bash
npx wix app release --version-type major --comment "First release"
```

9. Wait up to five minutes, then confirm the inquiries, unavailable dates, and settings collections exist and that the four sample inquiries are present.

## App Market listing

Open the app dashboard and fill App Profile. Proposed values:

| Field | Value |
| --- | --- |
| App name | Carver Inquiry Form |
| Teaser | Collect service requests and see which dates are unavailable. |
| Icon | `listing/icon-1000.png` (1000×1000 PNG, solid background, no text) |
| Pricing | Free |
| Required products | CMS |

Feature lines, at most four:

1. Collect the service, preferred date, and contact details.
2. Tell the visitor whether a date is unavailable.
3. Keep each inquiry on the site, with sample inquiries already filled in.
4. Optionally forward a new inquiry to a webhook you save.

Full description, written as prose:

Carver Inquiry Form adds an inquiry form to a local-business site. A visitor enters a name, email, optional phone number, service wanted, preferred date, optional party size or quantity, optional budget, and an optional message. The form checks the date against dates the owner has marked as unavailable and says whether the date is available. An unavailable date can still be submitted, and the inquiry is marked unavailable so the business can reply. Inquiries stay in the site dashboard. The owner can change the form heading, intro, date label, button, thank-you message, color, and which optional fields are shown. Forwarding an inquiry to Carver is optional and stays off until the owner saves a webhook URL.

Do not mention Wix in the teaser, features, or full description. Do not put the company name in the teaser.

## Media, demo site, and legal pages

1. Publish a demo site that shows the widget on a real page, with the sample inquiries visible in the dashboard. The listing needs that demo URL because the app appears on the live site.
2. Upload at least three images, and preferably five or six, at 1200×900 or larger. Show the form on the demo site, the unavailable-date note, the settings panel, and the dashboard. Do not upload a login screen or a plain text slide.
3. Host the privacy policy and terms. Drafts are in [PRIVACY.md](PRIVACY.md) and [TERMS.md](TERMS.md). Put the live terms URL in the listing. The privacy policy must be reachable from the listing or the consent flow.
4. Add a support email that a person reads.
5. In App Audience, set the required product to CMS only. This app does not need Stores or Bookings.
6. Release the version that matches the listing, then submit the app for App Market review from the dashboard. Do not submit a draft version.

## What a reviewer can test without Carver

1. Install the app on a site with the CMS.
2. Open the home page. The inquiry form is there, with no account prompt.
3. Choose 2027-04-20. The form says the date is unavailable.
4. Choose 2027-04-18 and send an inquiry as Lena Ortiz, lena.ortiz@example.com, service Haircut and color.
5. Open the dashboard page Inquiries. The new inquiry is listed, and Carver forwarding is off.
6. Leave the webhook blank. The app does not call Carver.

## Review notes to paste

The app stores inquiries in its own collections. Collection permissions are privileged, so the widget writes through the app endpoints and does not expose inquiry emails to site visitors. Carver forwarding is off until the site owner saves an HTTPS webhook. Basic setup, including the form text, date label, and optional fields, is free. The sample rows are fictional.
