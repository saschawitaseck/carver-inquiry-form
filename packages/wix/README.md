# Carver Inquiry Form

Site widget for local businesses. A visitor sends a name, email, optional phone number, service wanted, preferred date, optional party size or quantity, optional budget, and an optional message. The widget says whether that date is unavailable. The inquiry is stored in the site's app collections.

The owner chooses which optional fields to show and can rename the date label on each copy of the widget. The widget works without a Carver account. Forwarding to Carver is optional and stays off until the site owner saves an HTTPS webhook URL on the Inquiries dashboard page.

## What the app adds

- A Carver Inquiry Form widget, added to the home page on install. Each copy keeps its own heading, intro, date label, button label, thank-you message, accent color, and optional-field settings.
- An Inquiries dashboard page for recent inquiries, unavailable dates, and the optional Carver webhook.
- Three private collections: inquiries, unavailable dates, and settings. Visitors cannot read them. The widget talks to the app's own endpoints.

On first install the inquiries collection includes four fictional sample rows:

- Lena Ortiz, Willow and Comb in Maplewood, haircut and color, 2027-04-18
- Chris Adeyemi, Northline Plumbing in Riverton, kitchen leak repair, 2027-04-20
- Priya Shah, Field Note Photo in Cedar Falls, portrait session, 2027-05-02
- Maya Chen, Harbor and Pine in Portland, hall rental, 2027-06-12

The unavailable-dates collection includes 2027-04-20.

The site needs the CMS. In the app dashboard, mark CMS as a required product so the collections can be created.

## Local checks

```bash
npm install
npm test
npm run lint
```

`npm run lint` typechecks the app. A production build also needs the environment from a registered app:

```bash
npx wix env pull
npx wix app build
```

`wix.config.mjs` still has a placeholder app ID. Replace it before you build or release. See [SUBMISSION.md](SUBMISSION.md).

## Optional Carver connection

On Inquiries, paste the HTTPS webhook URL, save a secret if you have one, and check Forward each new inquiry to Carver. The app sends the inquiry fields as JSON. A failed forward does not delete the saved inquiry. There is no default Carver address.

License: Apache-2.0

Author: Sascha Witaseck
