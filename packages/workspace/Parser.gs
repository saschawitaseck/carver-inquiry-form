/**
 * Extract local-business inquiry details from an email subject and body.
 * Written so the same file can be loaded by the Node test runner.
 */

var CARVER_INQUIRY_MONTHS = {
  january: 1, jan: 1, february: 2, feb: 2, march: 3, mar: 3, april: 4, apr: 4,
  may: 5, june: 6, jun: 6, july: 7, jul: 7, august: 8, aug: 8,
  september: 9, sep: 9, sept: 9, october: 10, oct: 10, november: 11, nov: 11,
  december: 12, dec: 12
};

/**
 * @param {string} subject
 * @param {string} body
 * @param {string} fromHeader
 * @return {{isInquiry:boolean, contactName:string, contactEmail:string, service:string, preferredDate:string, partySize:string, budget:string, notes:string[]}}
 */
function parseInquiry(subject, body, fromHeader) {
  var text = String(subject || '') + '\n' + String(body || '');
  var notes = [];
  var preferredDate = extractDate(text);
  var partySize = extractPartySize(text);
  var budget = extractBudget(text);
  var service = extractService(text);
  var contact = extractContact(fromHeader, text);
  var isInquiry = looksLikeInquiry(text, preferredDate, partySize, service);

  if (!service) {
    notes.push('No service found.');
  }
  if (!preferredDate) {
    notes.push('No preferred date found.');
  }
  if (!partySize) {
    notes.push('No party size or quantity found.');
  }
  if (!budget) {
    notes.push('No budget found.');
  }

  return {
    isInquiry: isInquiry,
    contactName: contact.name,
    contactEmail: contact.email,
    service: service,
    preferredDate: preferredDate,
    partySize: partySize,
    budget: budget,
    notes: notes
  };
}

function looksLikeInquiry(text, preferredDate, partySize, service) {
  var haystack = String(text || '').toLowerCase();
  var keywords = [
    'inquiry', 'enquiry', 'appointment', 'booking', 'availability', 'quote',
    'estimate', 'schedule', 'service', 'repair', 'session', 'reservation',
    'tour', 'wedding'
  ];
  var hits = 0;
  for (var i = 0; i < keywords.length; i++) {
    if (haystack.indexOf(keywords[i]) !== -1) {
      hits++;
    }
  }
  return hits >= 2 || (hits >= 1 && (!!preferredDate || !!partySize || !!service));
}

function extractService(text) {
  var labeled = String(text).match(/\b(?:service(?:\s+wanted)?|looking for|requesting)\s*[:\-]\s*([^\n.]{2,80})/i);
  if (labeled) {
    return cleanService(labeled[1]);
  }

  var need = String(text).match(/\b(?:I|we)\s+(?:need|want|would like)\s+(?:a|an|the)?\s*([^\n.]{3,80})/i);
  if (need) {
    return cleanService(need[1]);
  }

  return '';
}

function cleanService(value) {
  var service = String(value || '').replace(/\s+/g, ' ').trim();
  service = service.replace(/\s+(?:on|for|at)\s+(?:January|February|March|April|May|June|July|August|September|October|November|December|\d).*$/i, '');
  service = service.replace(/[.,;:]+$/, '').trim();
  if (service.length < 2 || service.length > 120) {
    return '';
  }
  return service;
}

function extractDate(text) {
  var iso = String(text).match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (iso && validDate(iso[1], iso[2], iso[3])) {
    return iso[1] + '-' + iso[2] + '-' + iso[3];
  }

  var named = String(text).match(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d{2})\b/i);
  if (named) {
    var month = CARVER_INQUIRY_MONTHS[named[1].toLowerCase()];
    var day = pad(named[2]);
    var year = named[3];
    if (month && validDate(year, pad(month), day)) {
      return year + '-' + pad(month) + '-' + day;
    }
  }

  var dayFirst = String(text).match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?,?\s+(20\d{2})\b/i);
  if (dayFirst) {
    var month2 = CARVER_INQUIRY_MONTHS[dayFirst[2].toLowerCase()];
    var day2 = pad(dayFirst[1]);
    if (month2 && validDate(dayFirst[3], pad(month2), day2)) {
      return dayFirst[3] + '-' + pad(month2) + '-' + day2;
    }
  }

  var slash = String(text).match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);
  if (slash && validDate(slash[3], pad(slash[1]), pad(slash[2]))) {
    return slash[3] + '-' + pad(slash[1]) + '-' + pad(slash[2]);
  }

  return '';
}

function extractPartySize(text) {
  var match = String(text).match(/\b(\d{1,4})\s*(?:guests|guest|people|persons|pax|units|items)\b/i);
  if (!match) {
    match = String(text).match(/\b(?:party size|quantity|guest count|guests|party of|qty)\s*[:\-]?\s*(\d{1,4})\b/i);
  }
  if (!match) {
    return '';
  }
  var count = parseInt(match[1], 10);
  if (count < 1 || count > 2000) {
    return '';
  }
  return String(count);
}

function extractBudget(text) {
  var match = String(text).match(/\$\s?\d{1,3}(?:,\d{3})+(?:\.\d{2})?|\$\s?\d+(?:\.\d{2})?/);
  if (match) {
    return match[0].replace(/\s+/g, '');
  }
  var words = String(text).match(/\bbudget(?:\s+of|\s+is|:)?\s*\$?\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\s*(k|thousand))?\b/i);
  if (!words) {
    return '';
  }
  if (words[2]) {
    return '$' + words[1] + ',000';
  }
  return '$' + words[1];
}

function extractContact(fromHeader, text) {
  var from = String(fromHeader || '');
  var emailMatch = from.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  var email = emailMatch ? emailMatch[0] : '';
  var name = from.replace(/<[^>]+>/, '').replace(/"/g, '').trim();
  if (!name || name === email) {
    var bodyEmail = String(text).match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    if (!email && bodyEmail) {
      email = bodyEmail[0];
    }
    name = '';
  }
  return { name: name, email: email };
}

function validDate(year, month, day) {
  var y = parseInt(year, 10);
  var m = parseInt(month, 10);
  var d = parseInt(day, 10);
  if (m < 1 || m > 12 || d < 1 || d > 31) {
    return false;
  }
  var date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function pad(value) {
  var text = String(value);
  return text.length === 1 ? '0' + text : text;
}

function inquirySummary(parsed) {
  return [
    'Name: ' + (parsed.contactName || 'Not found'),
    'Email: ' + (parsed.contactEmail || 'Not found'),
    'Service: ' + (parsed.service || 'Not found'),
    'Date: ' + (parsed.preferredDate || 'Not found'),
    'Party size or quantity: ' + (parsed.partySize || 'Not found'),
    'Budget: ' + (parsed.budget || 'Not found')
  ].join('\n');
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    parseInquiry: parseInquiry,
    inquirySummary: inquirySummary
  };
}
