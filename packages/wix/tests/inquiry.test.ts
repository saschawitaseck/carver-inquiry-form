import test from 'node:test';
import assert from 'node:assert/strict';
import { dateLabel, dateStatus, isHttpsUrl, parseUnavailableDates, validateInquiry } from '../src/lib/inquiry.ts';

const valid = {
  name: 'Lena Ortiz',
  email: 'lena.ortiz@example.com',
  phone: '503-555-0148',
  service: 'Haircut and color',
  preferredDate: '2027-04-18',
  partySize: '',
  budget: '180',
  message: 'I would like an afternoon appointment at Willow and Comb in Maplewood.',
  consent: true,
  website: '',
};

test('accepts a complete inquiry with a blank optional party size', () => {
  const result = validateInquiry(valid, '2026-12-30');
  assert.equal(result.ok, true);
  assert.equal(result.data.service, 'Haircut and color');
  assert.equal(result.data.partySize, null);
  assert.equal(result.data.email, 'lena.ortiz@example.com');
});

test('accepts a party size when the visitor enters one', () => {
  const result = validateInquiry({ ...valid, name: 'Maya Chen', service: 'Hall rental', partySize: '110' }, '2026-12-30');
  assert.equal(result.ok, true);
  assert.equal(result.data.partySize, 110);
});

test('rejects a past date, a missing service, and a missing consent box', () => {
  const result = validateInquiry({ ...valid, preferredDate: '2026-01-01', service: '', consent: false, email: 'nope', partySize: '0' }, '2026-12-30');
  assert.equal(result.ok, false);
  assert.equal(result.errors.preferredDate, 'preferredDatePast');
  assert.equal(result.errors.service, 'service');
  assert.equal(result.errors.consent, 'consent');
  assert.equal(result.errors.email, 'email');
  assert.equal(result.errors.partySize, 'partySize');
});

test('treats a filled honeypot as spam', () => {
  const result = validateInquiry({ ...valid, website: 'https://spam.example' }, '2026-12-30');
  assert.equal(result.spam, true);
  assert.equal(result.ok, false);
});

test('unavailable dates ignore bad lines', () => {
  const unavailable = parseUnavailableDates('2027-04-20\nnope\n2027-04-20\n2027-06-12\n');
  assert.deepEqual(unavailable, ['2027-04-20', '2027-06-12']);
  assert.equal(dateStatus('2027-04-20', unavailable), 'unavailable');
  assert.equal(dateStatus('2027-04-21', unavailable), 'available');
});

test('date label falls back when it is too short', () => {
  assert.equal(dateLabel('Visit date'), 'Visit date');
  assert.equal(dateLabel('A'), 'Preferred date');
});

test('webhook URLs must be public HTTPS hosts', () => {
  assert.equal(isHttpsUrl(''), true);
  assert.equal(isHttpsUrl('https://hooks.example.com/carver/inquiries'), true);
  assert.equal(isHttpsUrl('http://hooks.example.com/carver'), false);
  assert.equal(isHttpsUrl('https://localhost/inquiries'), false);
});
