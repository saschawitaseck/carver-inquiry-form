/**
 * Card builders for the Gmail inquiry reader.
 */

function buildHomepageCard() {
  var settings = readSettings();
  var card = CardService.newCardBuilder();
  card.setHeader(CardService.newCardHeader().setTitle('Carver Inquiry Reader'));

  var intro = CardService.newCardSection();
  intro.addWidget(CardService.newTextParagraph().setText(
    'Open a customer inquiry in Gmail. This add-on reads that message and lays out the service, date, party size or quantity, budget, and contact details.'
  ));
  intro.addWidget(CardService.newTextParagraph().setText(
    settings.webhookUrl
      ? 'Carver forwarding is on. Sending an inquiry is a separate click, and only the details shown on the card are sent.'
      : 'No Carver connection is saved. You can still read inquiry details. Add a webhook later from Settings if you want one-click forwarding.'
  ));
  intro.addWidget(CardService.newTextButton()
    .setText('Preview a sample inquiry')
    .setOnClickAction(CardService.newAction().setFunctionName('showSampleInquiry')));
  card.addSection(intro);

  return card.build();
}

function buildInquiryCard(parsed, messageId) {
  var card = CardService.newCardBuilder();
  card.setHeader(CardService.newCardHeader()
    .setTitle(parsed.isInquiry ? 'Inquiry' : 'No inquiry found'));

  var section = CardService.newCardSection();
  if (!parsed.isInquiry) {
    section.addWidget(CardService.newTextParagraph().setText(
      'This message does not look like a customer inquiry. The fields below are whatever could still be read from it.'
    ));
  }

  section.addWidget(decorated('Name', parsed.contactName || 'Not found'));
  section.addWidget(decorated('Email', parsed.contactEmail || 'Not found'));
  section.addWidget(decorated('Service', parsed.service || 'Not found'));
  section.addWidget(decorated('Date', parsed.preferredDate || 'Not found'));
  section.addWidget(decorated('Party size or quantity', parsed.partySize || 'Not found'));
  section.addWidget(decorated('Budget', parsed.budget || 'Not found'));

  if (parsed.notes && parsed.notes.length) {
    section.addWidget(CardService.newTextParagraph().setText(parsed.notes.join(' ')));
  }

  var settings = readSettings();
  if (settings.webhookUrl) {
    section.addWidget(CardService.newTextButton()
      .setText('Send to Carver')
      .setOnClickAction(CardService.newAction()
        .setFunctionName('sendInquiryToCarver')
        .setParameters({ messageId: messageId || '' })));
  } else {
    section.addWidget(CardService.newTextParagraph().setText(
      'Carver is not connected. The details stay in this card. Open Settings to add a webhook if you use Carver.'
    ));
  }

  section.addWidget(CardService.newTextButton()
    .setText('Show copyable summary')
    .setOnClickAction(CardService.newAction()
      .setFunctionName('showInquirySummary')
      .setParameters({ messageId: messageId || '' })));

  card.addSection(section);
  return card.build();
}

function buildSettingsCard(notice) {
  var settings = readSettings();
  var card = CardService.newCardBuilder();
  card.setHeader(CardService.newCardHeader().setTitle('Settings'));

  var section = CardService.newCardSection();
  if (notice) {
    section.addWidget(CardService.newTextParagraph().setText(notice));
  }
  section.addWidget(CardService.newTextParagraph().setText(
    'Leave the webhook blank to use the add-on without Carver. A saved URL must start with ' + CARVER_WEBHOOK_PREFIX
  ));
  section.addWidget(CardService.newTextInput()
    .setFieldName('webhookUrl')
    .setTitle('Carver webhook URL')
    .setValue(settings.webhookUrl || ''));
  section.addWidget(CardService.newTextInput()
    .setFieldName('webhookSecret')
    .setTitle('Webhook secret (optional)')
    .setValue(''));
  section.addWidget(CardService.newTextParagraph().setText(
    settings.webhookSecret ? 'A secret is already saved. Leave the secret field blank to keep it.' : 'No secret is saved.'
  ));
  section.addWidget(CardService.newTextButton()
    .setText('Save settings')
    .setOnClickAction(CardService.newAction().setFunctionName('saveSettings')));
  section.addWidget(CardService.newTextButton()
    .setText('Disconnect Carver')
    .setOnClickAction(CardService.newAction().setFunctionName('disconnectCarver')));
  card.addSection(section);
  return card.build();
}

function buildAboutCard() {
  var card = CardService.newCardBuilder();
  card.setHeader(CardService.newCardHeader().setTitle('About'));
  var section = CardService.newCardSection();
  section.addWidget(CardService.newTextParagraph().setText(
    'Carver Inquiry Reader reads the Gmail message you have open and lays out the service, preferred date, party size or quantity, budget, and contact details.'
  ));
  section.addWidget(CardService.newTextParagraph().setText(
    'The add-on works without a Carver account. If you save a Carver webhook in Settings, Send to Carver posts only the details shown on the card.'
  ));
  section.addWidget(CardService.newTextParagraph().setText(
    'The add-on does not read other messages, send email, or change the open message.'
  ));
  card.addSection(section);
  return card.build();
}

function buildSupportCard() {
  var card = CardService.newCardBuilder();
  card.setHeader(CardService.newCardHeader().setTitle('Support'));
  var section = CardService.newCardSection();
  section.addWidget(CardService.newTextParagraph().setText(
    'Open a customer inquiry, then open this add-on. Use Preview a sample inquiry on the homepage if you want to see the card before a real message arrives.'
  ));
  section.addWidget(CardService.newTextParagraph().setText(
    'If a field says Not found, the message did not include that detail in a form the add-on can read. You can still copy the summary and reply yourself.'
  ));
  section.addWidget(CardService.newTextParagraph().setText(
    'Carver forwarding stays off until you save a webhook. Disconnect Carver in Settings to stop forwarding. Inquiry reading keeps working either way.'
  ));
  card.addSection(section);
  return card.build();
}

function buildSummaryCard(parsed) {
  var card = CardService.newCardBuilder();
  card.setHeader(CardService.newCardHeader().setTitle('Inquiry summary'));
  var section = CardService.newCardSection();
  section.addWidget(CardService.newTextParagraph().setText(inquirySummary(parsed)));
  card.addSection(section);
  return card.build();
}

function decorated(label, value) {
  return CardService.newDecoratedText()
    .setTopLabel(label)
    .setText(value)
    .setWrapText(true);
}

function notify(text) {
  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText(text))
    .build();
}

function pushCard(card) {
  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card))
    .build();
}

function updateCard(card) {
  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().updateCard(card))
    .build();
}
