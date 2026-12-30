const test = require('node:test');
const assert = require('node:assert/strict');
const { CARVER_WEBHOOK_PREFIX, isAllowedWebhook } = require('../Webhook.gs');

test('accepts a URL under the published webhook prefix', () => {
  assert.equal(isAllowedWebhook(CARVER_WEBHOOK_PREFIX + 'inquiries'), true);
  assert.equal(isAllowedWebhook(CARVER_WEBHOOK_PREFIX), true);
});

test('rejects blank, http, and off-prefix URLs', () => {
  assert.equal(isAllowedWebhook(''), false);
  assert.equal(isAllowedWebhook('http://ingest.example.com/carver/inquiries'), false);
  assert.equal(isAllowedWebhook('https://hooks.example.com/carver/inquiries'), false);
  assert.equal(isAllowedWebhook('https://localhost/carver/inquiries'), false);
});
