# Submit Carver Inquiry Form to WordPress.org

Do these steps yourself. This repository does not submit the plugin.

Guidelines used while building the plugin:

- https://developer.wordpress.org/plugins/wordpress-org/
- https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/
- https://developer.wordpress.org/plugins/wordpress-org/common-issues/
- https://developer.wordpress.org/plugins/wordpress-org/how-your-readme-txt-works/

## Before you upload

1. Sign in at https://wordpress.org/ with the account that will own the plugin. Turn on two-factor authentication. Use an email address you read yourself. WordPress.org does not accept auto-replies on the plugin contact address.
2. Open `carver-inquiry-form/readme.txt` and replace `Contributors: saschawitaseck` with your real WordPress.org username. The value is case-sensitive. It must be the username, not a display name or email address.
3. From `packages/wordpress`, run `composer install`, `composer phpcs`, and `composer test`.
4. On a WordPress 7.2 site with Plugin Check installed, run `wp plugin check carver-inquiry-form`. The result should be no errors.
5. Build a zip that contains only the plugin folder:

```bash
cd packages/wordpress
zip -r carver-inquiry-form.zip carver-inquiry-form \
  -x 'carver-inquiry-form/.DS_Store'
```

The zip must be under 10 MB. Do not include `vendor`, tests, `composer.json`, or the listing images in `packages/wordpress/assets`.

## Upload

1. Open https://wordpress.org/plugins/developers/add/
2. Upload `carver-inquiry-form.zip`.
3. If WordPress.org proposes the slug `carver-inquiry-form`, keep it. The main file, text domain, and folder already use that slug.
4. Wait for the review email. Reply from the same account if the review team asks for a change. Do not upload a second copy while the first review is open.

## After approval

WordPress.org creates an SVN repository. Check it out, then:

1. Put the contents of `carver-inquiry-form/` in `trunk/`. The main file must be `trunk/carver-inquiry-form.php`, not a nested folder.
2. Copy these files into SVN `assets/`:
   - `packages/wordpress/assets/screenshot-1.png` as `screenshot-1.png`
   - `packages/wordpress/assets/screenshot-2.png` as `screenshot-2.png`
   - `packages/wordpress/assets/screenshot-3.png` as `screenshot-3.png`
   - `packages/wordpress/assets/icon-256x256.png` as `icon-256x256.png`
   - `packages/wordpress/assets/banner-772x250.png` as `banner-772x250.png`
3. Copy `trunk` to `tags/1.0.0`.
4. Commit once, with a message such as `Release 1.0.0`.

The screenshots in `assets/` show the generic inquiry form, the settings page, and the inquiry list. Replace them if you capture the plugin on your own review site. Keep the form, the settings page, and the inquiry list.

## Proposed readme values

These values are already in `carver-inquiry-form/readme.txt`, except the contributor username, which you must confirm.

| Field | Value |
| --- | --- |
| Plugin name | Carver Inquiry Form |
| Contributors | Your WordPress.org username |
| Tags | inquiry, form, availability, contact, booking |
| Requires at least | 6.4 |
| Tested up to | 7.2 |
| Requires PHP | 7.4 |
| Stable tag | 1.0.0 |
| License | GPLv2 or later |
| Short description | Collect service inquiries with a preferred date and contact details, and show whether a date is unavailable. |

## What a reviewer can test without Carver

1. Activate the plugin.
2. Open Settings → Inquiry Form and add `2027-04-20` under Unavailable dates.
3. Add the Inquiry Form block, or the shortcode `[carver_inquiry_form]`, to a page.
4. Choose `2027-04-20`. The form says the date is unavailable and still accepts the inquiry.
5. Choose `2027-04-21` and send a complete inquiry, for example Lena Ortiz, lena.ortiz@example.com, service Haircut and color. The inquiry appears under Inquiries and the plugin tries to email the notification address.
6. Leave the Carver webhook blank. No external request is made.

## Optional Carver fields

Leave these blank for the review unless you want to show forwarding:

- Forward each new inquiry to Carver: unchecked
- Carver webhook URL: empty
- Webhook secret: empty

If you do demonstrate forwarding, use a public HTTPS URL you control. The plugin rejects HTTP, localhost, IP addresses, and URLs that contain a username or password.

## Support

Answer plugin support on the WordPress.org forum for this plugin. Keep the contact email on the WordPress.org account current.
