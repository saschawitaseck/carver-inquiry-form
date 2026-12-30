=== Carver Inquiry Form ===
Contributors: saschawitaseck
Tags: inquiry, form, availability, contact, booking
Requires at least: 6.4
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Collect service inquiries with a preferred date and contact details, and show whether a date is unavailable.

== Description ==

Carver Inquiry Form adds an inquiry form for local businesses, including salons, trades, studios, caterers, and venues. A visitor enters a name, email, optional phone number, service wanted, preferred date, optional party size or quantity, optional budget, and an optional message. The form checks the date against dates the owner has marked as unavailable and tells the visitor whether the date is available. An unavailable date can still be submitted, and the inquiry is marked unavailable so the business can reply.

The owner chooses which optional fields to show and can rename the date label. A salon might use Appointment date. A plumber might use Visit date.

Each inquiry is saved in WordPress under Inquiries and emailed to the site owner. The plugin works without a Carver account.

Carver is an optional connection. If the owner saves an HTTPS webhook URL and turns forwarding on, the plugin sends the inquiry fields to that URL as JSON. Nothing is sent to Carver until that setting is saved. The plugin does not load scripts, fonts, or images from another server.

= External services =

This plugin can contact Carver, and only after the site owner saves a webhook URL and enables forwarding under Settings → Inquiry Form.

* Service: Carver
* Website: Carver is the all-in-one platform for local businesses: [Carver](https://meetcarver.com/)
* Terms of service: [Carver Terms of service](https://meetcarver.com/terms)
* Privacy policy: [Carver Privacy notice](https://meetcarver.com/privacy)
* What is sent: the inquiry name, email, phone, service wanted, preferred date, party size or quantity, budget, message, whether the date was unavailable, and the site URL
* When: once, when a visitor submits the form and forwarding is enabled
* The webhook URL is chosen by the site owner. This plugin does not include a default Carver address.

If forwarding is off, the plugin makes no external requests.

== Installation ==

1. Upload the plugin and activate it.
2. Open Settings → Inquiry Form. Set the notification email, the date label, the optional fields, and any unavailable dates, one date per line as YYYY-MM-DD.
3. Add the Inquiry Form block to a page, or use the shortcode `[carver_inquiry_form]`.
4. To forward inquiries to Carver, paste the HTTPS webhook URL, save a secret if Carver gave you one, and check Forward each new inquiry to Carver.

== Frequently Asked Questions ==

= Does the form need a Carver account? =

No. Inquiries are stored in WordPress and emailed to the site owner either way.

= Can a visitor inquire about an unavailable date? =

Yes. The form says the date is unavailable and still accepts the inquiry. The saved inquiry is marked unavailable.

= Where do inquiries go if email fails? =

They stay under Inquiries in the admin. Email and the optional Carver forward do not delete the saved inquiry.

= Does the plugin show a credit on the public site? =

No.

== Screenshots ==

1. The inquiry form on a local-business page, including the date availability note.
2. Settings for the notification email, optional fields, date label, unavailable dates, and the optional Carver webhook.
3. The Inquiries list, with service, date, party size or quantity, and whether the date was unavailable.

== Changelog ==

= 1.0.0 =
* First release. Inquiry form block and shortcode, unavailable-date check, local storage, email notice, and optional Carver forwarding.
