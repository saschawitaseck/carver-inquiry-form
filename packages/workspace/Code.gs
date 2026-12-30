/**
 * Gmail triggers and actions for Carver Inquiry Reader.
 */

var SAMPLE_SUBJECT = 'Appointment inquiry at Willow and Comb';
var SAMPLE_BODY = 'Hello, I am Lena Ortiz. Service wanted: haircut and color. I would like an appointment at Willow and Comb in Maplewood on April 18, 2027. My budget is $180.';
var SAMPLE_FROM = 'Lena Ortiz <lena.ortiz@example.com>';

function onHomepage(e) {
  return buildHomepageCard();
}

function onGmailMessage(e) {
  var parsed = readOpenMessage(e);
  return [buildInquiryCard(parsed.details, parsed.messageId)];
}

function showSampleInquiry(e) {
  var details = parseInquiry(SAMPLE_SUBJECT, SAMPLE_BODY, SAMPLE_FROM);
  return pushCard(buildInquiryCard(details, 'sample'));
}

function showInquirySummary(e) {
  var details = detailsForAction(e);
  return pushCard(buildSummaryCard(details));
}

function openSettings(e) {
  return buildSettingsCard('');
}

function saveSettings(e) {
  var inputs = e.commonEventObject.formInputs || {};
  var url = formValue(inputs, 'webhookUrl');
  var secret = formValue(inputs, 'webhookSecret');

  if (url && !isAllowedWebhook(url)) {
    return updateCard(buildSettingsCard('Enter the Carver webhook URL that starts with ' + CARVER_WEBHOOK_PREFIX + ', or leave the field blank.'));
  }

  var props = PropertiesService.getUserProperties();
  props.setProperty('carverWebhookUrl', url);
  if (secret) {
    props.setProperty('carverWebhookSecret', secret);
  }
  if (!url) {
    props.deleteProperty('carverWebhookSecret');
  }

  return updateCard(buildSettingsCard(url ? 'Carver webhook saved.' : 'Carver is disconnected. Inquiry reading still works.'));
}

function disconnectCarver(e) {
  var props = PropertiesService.getUserProperties();
  props.deleteProperty('carverWebhookUrl');
  props.deleteProperty('carverWebhookSecret');
  return updateCard(buildSettingsCard('Carver is disconnected. Inquiry reading still works.'));
}

function sendInquiryToCarver(e) {
  var settings = readSettings();
  if (!settings.webhookUrl) {
    return notify('Save a Carver webhook in Settings before sending.');
  }
  if (!isAllowedWebhook(settings.webhookUrl)) {
    return notify('The saved webhook is not a public HTTPS URL.');
  }

  var details = detailsForAction(e);
  var payload = {
    source: 'gmail',
    name: details.contactName,
    email: details.contactEmail,
    service: details.service,
    preferredDate: details.preferredDate,
    partySize: details.partySize ? parseInt(details.partySize, 10) : null,
    budget: details.budget,
    isInquiry: details.isInquiry
  };

  var headers = {};
  if (settings.webhookSecret) {
    headers.Authorization = 'Bearer ' + settings.webhookSecret;
  }

  var response;
  try {
    response = UrlFetchApp.fetch(settings.webhookUrl, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      headers: headers,
      muteHttpExceptions: true
    });
  } catch (error) {
    return notify('Carver could not be reached. The inquiry was not sent.');
  }

  var code = response.getResponseCode();
  if (code >= 200 && code < 300) {
    return notify('Inquiry sent to Carver.');
  }
  return notify('Carver returned HTTP ' + code + '. The inquiry was not accepted.');
}

function readOpenMessage(e) {
  var messageId = e && e.gmail ? e.gmail.messageId : '';
  if (!messageId) {
    return { messageId: '', details: parseInquiry('', '', '') };
  }

  GmailApp.setCurrentMessageAccessToken(e.gmail.accessToken);
  var message = GmailApp.getMessageById(messageId);
  var details = parseInquiry(message.getSubject(), message.getPlainBody(), message.getFrom());
  return { messageId: messageId, details: details };
}

function detailsForAction(e) {
  var messageId = e && e.parameters ? e.parameters.messageId : '';
  if (messageId === 'sample' || !messageId) {
    return parseInquiry(SAMPLE_SUBJECT, SAMPLE_BODY, SAMPLE_FROM);
  }
  return readOpenMessage(e).details;
}

function readSettings() {
  var props = PropertiesService.getUserProperties();
  return {
    webhookUrl: props.getProperty('carverWebhookUrl') || '',
    webhookSecret: props.getProperty('carverWebhookSecret') || ''
  };
}

function formValue(inputs, name) {
  if (!inputs[name] || !inputs[name].stringInputs || !inputs[name].stringInputs.value) {
    return '';
  }
  return String(inputs[name].stringInputs.value[0] || '').trim();
}

function openAbout(e) {
  return buildAboutCard();
}

function openSupport(e) {
  return buildSupportCard();
}
