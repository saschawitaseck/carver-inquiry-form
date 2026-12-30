# Carver Inquiry Form

WordPress plugin for local businesses. A visitor sends a name, email, optional phone number, service wanted, preferred date, optional party size or quantity, optional budget, and an optional message. The form says whether that date is unavailable. The inquiry is stored in WordPress and emailed to the site owner.

The owner chooses which optional fields to show and can rename the date label. The plugin works without a Carver account. Forwarding to Carver is optional and stays off until the site owner saves an HTTPS webhook URL and turns forwarding on.

## What gets stored

Each inquiry is a private `carver_inquiry` post. The owner sees it under Inquiries. The public availability check answers for one date only and does not return the full unavailable list.

A filled hidden Website field is treated as spam. The form also limits successful submissions from one visitor. The visitor address is stored only as a hash, for ten minutes.

## Install locally

1. Copy `carver-inquiry-form` into `wp-content/plugins/`.
2. Activate Carver Inquiry Form.
3. Open Settings → Inquiry Form. Set the notification email, the date label, the optional fields, and any unavailable dates, one `YYYY-MM-DD` date per line.
4. Add the Inquiry Form block to a page, or use the shortcode `[carver_inquiry_form]`.

## Optional Carver connection

Under Settings → Inquiry Form, paste the HTTPS webhook URL, save a secret if you have one, and check Forward each new inquiry to Carver. The plugin sends the inquiry fields as JSON. A failed forward does not delete the saved inquiry. The plugin does not load scripts, fonts, or images from another server, and it has no default Carver address.

## Checks

From `packages/wordpress`:

```bash
composer install
composer phpcs
composer test
```

Plugin Check needs a WordPress install with the plugin activated:

```bash
wp plugin check carver-inquiry-form
```

## Directory listing

Submission steps and proposed field values are in [SUBMISSION.md](SUBMISSION.md). Listing images are in [assets](assets/). Do not upload those images inside the plugin zip. WordPress.org serves screenshots, icons, and banners from the plugin's SVN `assets` directory.

License: GPL-2.0-or-later

Author: Sascha Witaseck
