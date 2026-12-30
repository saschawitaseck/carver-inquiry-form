import React, { type FC, useCallback, useEffect, useState } from 'react';
import { widget } from '@wix/editor';
import { FormField, Input, SidePanel, ToggleSwitch, WixDesignSystemProvider } from '@wix/design-system';
import '@wix/design-system/styles.global.css';

const Panel: FC = () => {
  const [heading, setHeading] = useState('Send an inquiry');
  const [intro, setIntro] = useState('Tell us the service, the date, and how to reach you.');
  const [buttonLabel, setButtonLabel] = useState('Send inquiry');
  const [successMessage, setSuccessMessage] = useState('Thank you. Your inquiry has been received and the business will reply by email.');
  const [accentColor, setAccentColor] = useState('#3e4a3a');
  const [dateLabel, setDateLabel] = useState('Preferred date');
  const [showPhone, setShowPhone] = useState(true);
  const [showPartySize, setShowPartySize] = useState(true);
  const [showBudget, setShowBudget] = useState(true);
  const [showMessage, setShowMessage] = useState(true);

  useEffect(() => {
    void Promise.all([
      widget.getProp('heading'),
      widget.getProp('intro'),
      widget.getProp('button-label'),
      widget.getProp('success-message'),
      widget.getProp('accent-color'),
      widget.getProp('date-label'),
      widget.getProp('show-phone'),
      widget.getProp('show-party-size'),
      widget.getProp('show-budget'),
      widget.getProp('show-message'),
    ]).then(([nextHeading, nextIntro, nextButton, nextSuccess, nextAccent, nextDateLabel, nextPhone, nextParty, nextBudget, nextMessage]) => {
      if (nextHeading) setHeading(String(nextHeading));
      if (nextIntro) setIntro(String(nextIntro));
      if (nextButton) setButtonLabel(String(nextButton));
      if (nextSuccess) setSuccessMessage(String(nextSuccess));
      if (nextAccent) setAccentColor(String(nextAccent));
      if (nextDateLabel) setDateLabel(String(nextDateLabel));
      if (nextPhone === 'false') setShowPhone(false);
      if (nextParty === 'false') setShowPartySize(false);
      if (nextBudget === 'false') setShowBudget(false);
      if (nextMessage === 'false') setShowMessage(false);
    });
  }, []);

  const save = useCallback(async (key: string, value: string) => {
    await widget.setProp(key, value);
    await widget.getProp(key);
  }, []);

  const toggle = (key: string, current: boolean, setValue: (next: boolean) => void) => {
    const next = !current;
    setValue(next);
    void save(key, next ? 'true' : 'false');
  };

  return (
    <WixDesignSystemProvider>
      <SidePanel width="300" height="100vh">
        <SidePanel.Content noPadding stretchVertically>
          <SidePanel.Field>
            <FormField label="Heading">
              <Input
                value={heading}
                aria-label="Heading"
                onChange={(event) => {
                  setHeading(event.target.value);
                  void save('heading', event.target.value);
                }}
              />
            </FormField>
          </SidePanel.Field>
          <SidePanel.Field>
            <FormField label="Intro">
              <Input
                value={intro}
                aria-label="Intro"
                onChange={(event) => {
                  setIntro(event.target.value);
                  void save('intro', event.target.value);
                }}
              />
            </FormField>
          </SidePanel.Field>
          <SidePanel.Field>
            <FormField label="Date field label" infoContent="A salon might use Appointment date. A plumber might use Visit date.">
              <Input
                value={dateLabel}
                aria-label="Date field label"
                onChange={(event) => {
                  setDateLabel(event.target.value);
                  void save('date-label', event.target.value);
                }}
              />
            </FormField>
          </SidePanel.Field>
          <SidePanel.Field>
            <FormField label="Button label">
              <Input
                value={buttonLabel}
                aria-label="Button label"
                onChange={(event) => {
                  setButtonLabel(event.target.value);
                  void save('button-label', event.target.value);
                }}
              />
            </FormField>
          </SidePanel.Field>
          <SidePanel.Field>
            <FormField label="Thank-you message">
              <Input
                value={successMessage}
                aria-label="Thank-you message"
                onChange={(event) => {
                  setSuccessMessage(event.target.value);
                  void save('success-message', event.target.value);
                }}
              />
            </FormField>
          </SidePanel.Field>
          <SidePanel.Field>
            <FormField label="Accent color" infoContent="Six-digit hex color, such as #3e4a3a.">
              <Input
                value={accentColor}
                aria-label="Accent color"
                onChange={(event) => {
                  setAccentColor(event.target.value);
                  void save('accent-color', event.target.value);
                }}
              />
            </FormField>
          </SidePanel.Field>
          <SidePanel.Field>
            <FormField label="Show phone">
              <ToggleSwitch checked={showPhone} aria-label="Show phone" onChange={() => toggle('show-phone', showPhone, setShowPhone)} />
            </FormField>
          </SidePanel.Field>
          <SidePanel.Field>
            <FormField label="Show party size or quantity">
              <ToggleSwitch checked={showPartySize} aria-label="Show party size or quantity" onChange={() => toggle('show-party-size', showPartySize, setShowPartySize)} />
            </FormField>
          </SidePanel.Field>
          <SidePanel.Field>
            <FormField label="Show budget">
              <ToggleSwitch checked={showBudget} aria-label="Show budget" onChange={() => toggle('show-budget', showBudget, setShowBudget)} />
            </FormField>
          </SidePanel.Field>
          <SidePanel.Field>
            <FormField label="Show message">
              <ToggleSwitch checked={showMessage} aria-label="Show message" onChange={() => toggle('show-message', showMessage, setShowMessage)} />
            </FormField>
          </SidePanel.Field>
        </SidePanel.Content>
      </SidePanel>
    </WixDesignSystemProvider>
  );
};

export default Panel;
