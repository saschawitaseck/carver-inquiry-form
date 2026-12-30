# Carver Inquiry Reader

Gmail add-on for local businesses. When the owner opens a message, the add-on reads that message and lays out the contact name, email, service wanted, preferred date, party size or quantity, and budget. A copyable summary is always available.

The add-on works without a Carver account. Send to Carver appears only after the user saves a webhook in Settings. The add-on does not send email and does not change the open message.

## Scopes

The manifest asks only for:

- `gmail.addons.execute`, so the add-on can run in Gmail
- `gmail.addons.current.message.readonly`, so it can read the open message
- `script.external_request`, so Send to Carver can post the summary

It does not request `gmail.readonly` or `https://mail.google.com/`.

## Try the parser locally

```bash
npm test
npm run lint
```

The sample message used by Preview a sample inquiry is from Lena Ortiz about a haircut and color at Willow and Comb in Maplewood on April 18, 2027, with a budget of $180. The parser tests also cover a plumber in Riverton, a photographer in Cedar Falls, and a hall rental in Portland.

## Before a versioned deployment

`appsscript.json` contains a placeholder logo URL and a placeholder webhook prefix, `https://ingest.example.com/carver/`. Replace both before you create the deployment that Marketplace review will open. The same prefix must be set in `Webhook.gs`. See [SUBMISSION.md](SUBMISSION.md).

License: Apache-2.0

Author: Sascha Witaseck
