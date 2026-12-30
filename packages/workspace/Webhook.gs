/**
 * Webhook checks for optional Carver forwarding.
 * The published add-on may call only the prefix in appsscript.json.
 */

var CARVER_WEBHOOK_PREFIX = 'https://ingest.example.com/carver/';

function isAllowedWebhook(url) {
  var value = String(url || '').trim();
  if (!value || value.length > 300) {
    return false;
  }
  if (value.indexOf(CARVER_WEBHOOK_PREFIX) !== 0) {
    return false;
  }
  if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/\S+$/i.test(value)) {
    return false;
  }
  return true;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CARVER_WEBHOOK_PREFIX: CARVER_WEBHOOK_PREFIX,
    isAllowedWebhook: isAllowedWebhook
  };
}
