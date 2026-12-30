const test = require('node:test');
const assert = require('node:assert/strict');
const { parseInquiry, inquirySummary } = require('../Parser.gs');

test('reads a salon appointment with a named date and budget', () => {
  const parsed = parseInquiry(
    'Appointment inquiry',
    'Hello, I am Lena Ortiz. Service wanted: haircut and color. I would like an appointment at Willow and Comb in Maplewood on April 18, 2027. My budget is $180.',
    'Lena Ortiz <lena.ortiz@example.com>'
  );

  assert.equal(parsed.isInquiry, true);
  assert.equal(parsed.contactName, 'Lena Ortiz');
  assert.equal(parsed.contactEmail, 'lena.ortiz@example.com');
  assert.equal(parsed.service, 'haircut and color');
  assert.equal(parsed.preferredDate, '2027-04-18');
  assert.equal(parsed.partySize, '');
  assert.equal(parsed.budget, '$180');
});

test('reads a plumber repair request and a quantity', () => {
  const parsed = parseInquiry(
    'Repair quote',
    'I need a kitchen leak repair on 20 April 2027. Quantity: 1. Please call when you have availability.',
    'Chris Adeyemi <chris.adeyemi@example.com>'
  );

  assert.equal(parsed.isInquiry, true);
  assert.equal(parsed.service, 'kitchen leak repair');
  assert.equal(parsed.preferredDate, '2027-04-20');
  assert.equal(parsed.partySize, '1');
  assert.equal(parsed.contactEmail, 'chris.adeyemi@example.com');
});

test('reads a photographer session with a party size and a budget written with k', () => {
  const parsed = parseInquiry(
    'Portrait session',
    'Looking for: portrait session on May 2, 2027. Party of 4. Budget of 1k.',
    'priya.shah@example.com'
  );

  assert.equal(parsed.isInquiry, true);
  assert.equal(parsed.service, 'portrait session');
  assert.equal(parsed.preferredDate, '2027-05-02');
  assert.equal(parsed.partySize, '4');
  assert.equal(parsed.budget, '$1,000');
});

test('reads a venue inquiry as one local-business example', () => {
  const parsed = parseInquiry(
    'Hall rental availability',
    'We would like to tour Harbor and Pine in Portland for a hall rental on June 12, 2027. We expect 110 guests and our budget is $14,000.',
    'Maya Chen <maya.chen@example.com>'
  );

  assert.equal(parsed.isInquiry, true);
  assert.equal(parsed.preferredDate, '2027-06-12');
  assert.equal(parsed.partySize, '110');
  assert.equal(parsed.budget, '$14,000');
});

test('does not treat a newsletter as an inquiry', () => {
  const parsed = parseInquiry(
    'March newsletter',
    'This month we painted the front room and planted lavender. See you at the open house.',
    'Willow Notes <notes@example.com>'
  );

  assert.equal(parsed.isInquiry, false);
  assert.equal(parsed.preferredDate, '');
  assert.equal(parsed.partySize, '');
});

test('rejects an impossible date', () => {
  const parsed = parseInquiry(
    'Appointment',
    'Could we book February 31, 2027 for a haircut?',
    'Sam <sam@example.com>'
  );

  assert.equal(parsed.preferredDate, '');
});

test('summary lists the extracted fields', () => {
  const summary = inquirySummary({
    contactName: 'Lena Ortiz',
    contactEmail: 'lena.ortiz@example.com',
    service: 'haircut and color',
    preferredDate: '2027-04-18',
    partySize: '',
    budget: '$180'
  });

  assert.match(summary, /Lena Ortiz/);
  assert.match(summary, /haircut and color/);
  assert.match(summary, /2027-04-18/);
});
