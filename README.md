# Carver inquiry tools

Inquiry forms for WordPress and Wix and an inquiry reader for Gmail, for any local business. By Sascha Witaseck, building Carver, the all-in-one platform local businesses run on.

Each integration works on its own. Connecting Carver is optional and is configured by the business.

| Package | Directory | What it does |
| --- | --- | --- |
| [carver-inquiry-form](packages/wordpress/README.md) | WordPress.org Plugin Directory | Carver Inquiry Form. Inquiry form block and shortcode. Stores inquiries in WordPress, emails the owner, checks dates the owner has marked unavailable, and can forward each inquiry to a Carver webhook. |
| [carver-inquiry-form-wix](packages/wix/README.md) | Wix App Market | Carver Inquiry Form. Site widget with the same inquiry fields, a dashboard for inquiries and unavailable dates, and the same optional Carver webhook. |
| [carver-inquiry-reader](packages/workspace/README.md) | Google Workspace Marketplace | Carver Inquiry Reader. Gmail add-on that reads the open message, lays out the service, date, party size or quantity, budget, and contact details, and can send that summary to Carver. |

Nothing in this repository submits a listing or publishes an app. Human submission steps are in each package's `SUBMISSION.md`.

## Requirements these packages are built against

- WordPress.org: [plugin directory](https://developer.wordpress.org/plugins/wordpress-org/), [detailed guidelines](https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/), [common review issues](https://developer.wordpress.org/plugins/wordpress-org/common-issues/). The plugin is GPLv2 or later, stores inquiries locally, and contacts Carver only after the owner saves a webhook URL.
- Wix App Market: [launching apps](https://dev.wix.com/docs/build-apps/launch-your-app/about-launching-apps), [guidelines](https://dev.wix.com/docs/build-apps/launch-your-app/app-distribution/app-market-guidelines), [rejection reasons](https://dev.wix.com/docs/build-apps/launch-your-app/app-distribution/common-reasons-for-app-rejection). The widget has no `h1`, uses fictional demo inquiries from a salon, a plumber, a photographer, and a venue, keeps each widget's copy in its own settings, and leaves basic setup free.
- Google Workspace Marketplace: [how to publish](https://developers.google.com/workspace/marketplace/how-to-publish), [review criteria](https://developers.google.com/workspace/marketplace/about-app-review). The add-on has a homepage, uses the current-message read scope, and requests no broader Gmail access.

## Local checks

```bash
# WordPress coding standards and unit tests (from packages/wordpress)
composer install
composer phpcs
composer test

# Wix validation, typecheck, and inquiry helpers
cd packages/wix && npm install && npm test && npm run lint

# Gmail inquiry parser and webhook checks
cd packages/workspace && npm test && npm run lint
```

Plugin Check needs a local WordPress install. See `packages/wordpress/README.md`.

## License

The repository is licensed under the Apache License, Version 2.0. The WordPress plugin in `packages/wordpress/carver-inquiry-form` is licensed under the GNU General Public License, version 2 or later, because the WordPress.org plugin directory requires a GPL-compatible license.

## Author

Sascha Witaseck
