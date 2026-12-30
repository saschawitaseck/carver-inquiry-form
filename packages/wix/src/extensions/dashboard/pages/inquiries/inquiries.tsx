import React, { type FC, useEffect, useState } from 'react';
import { httpClient } from '@wix/essentials';
import {
  Box,
  Button,
  Card,
  Checkbox,
  FormField,
  Input,
  Page,
  Text,
  WixDesignSystemProvider,
} from '@wix/design-system';
import '@wix/design-system/styles.global.css';

type Inquiry = {
  _id?: string;
  contactName?: string;
  email?: string;
  service?: string;
  preferredDate?: string;
  partySize?: number | null;
  dateStatus?: string;
  carverState?: string;
  message?: string;
};

const InquiriesPage: FC = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [unavailableDatesText, setUnavailableDatesText] = useState('');
  const [notifyEmail, setNotifyEmail] = useState('');
  const [carverEnabled, setCarverEnabled] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [hasSecret, setHasSecret] = useState(false);
  const [notice, setNotice] = useState('Loading inquiries…');

  const base = () => new URL(import.meta.url).origin;

  const load = async () => {
    const response = await httpClient.fetchWithAuth(`${base()}/dashboard`);
    const body = await response.json();
    if (!response.ok) {
      setNotice(body.error || 'Inquiries could not be loaded.');
      return;
    }
    setInquiries(body.inquiries || []);
    setUnavailableDatesText((body.unavailableDates || []).join('\n'));
    setNotifyEmail(body.settings?.notifyEmail || '');
    setCarverEnabled(Boolean(body.settings?.carverEnabled));
    setWebhookUrl(body.settings?.webhookUrl || '');
    setHasSecret(Boolean(body.settings?.hasSecret));
    setNotice(body.inquiries?.length ? '' : 'No inquiries yet. The sample rows appear after the app creates its collections.');
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async () => {
    setNotice('Saving…');
    const response = await httpClient.fetchWithAuth(`${base()}/dashboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notifyEmail,
        carverEnabled,
        webhookUrl,
        webhookSecret,
        unavailableDatesText,
      }),
    });
    const body = await response.json();
    if (!response.ok) {
      setNotice(body.error || 'Settings could not be saved.');
      return;
    }
    setWebhookSecret('');
    setNotice('Saved. New inquiries use these settings.');
    await load();
  };

  return (
    <WixDesignSystemProvider features={{ newColorsBranding: true }}>
      <Page>
        <Page.Header
          title="Inquiries"
          subtitle="Inquiries stay on this site. Carver forwarding is optional."
        />
        <Page.Content>
          <Box direction="vertical" gap="24px">
            {notice ? <Text>{notice}</Text> : null}
            <Card>
              <Card.Header title="Settings" />
              <Card.Divider />
              <Card.Content>
                <Box direction="vertical" gap="12px">
                  <FormField label="Notification email">
                    <Input value={notifyEmail} onChange={(event) => setNotifyEmail(event.target.value)} aria-label="Notification email" />
                  </FormField>
                  <FormField label="Unavailable dates" infoContent="One date per line, as YYYY-MM-DD.">
                    <textarea
                      aria-label="Unavailable dates"
                      rows={5}
                      value={unavailableDatesText}
                      onChange={(event) => setUnavailableDatesText(event.target.value)}
                      style={{ width: '100%', font: 'inherit' }}
                    />
                  </FormField>
                  <Checkbox checked={carverEnabled} onChange={() => setCarverEnabled(!carverEnabled)}>
                    Forward each new inquiry to Carver
                  </Checkbox>
                  <FormField label="Carver webhook URL" infoContent="Leave blank to keep inquiries only on this site.">
                    <Input value={webhookUrl} onChange={(event) => setWebhookUrl(event.target.value)} aria-label="Carver webhook URL" />
                  </FormField>
                  <FormField label="Webhook secret" infoContent={hasSecret ? 'A secret is saved. Leave blank to keep it.' : 'Optional.'}>
                    <Input type="password" value={webhookSecret} onChange={(event) => setWebhookSecret(event.target.value)} aria-label="Webhook secret" />
                  </FormField>
                  <Button onClick={() => { void save(); }}>Save settings</Button>
                </Box>
              </Card.Content>
            </Card>
            <Card>
              <Card.Header title="Recent inquiries" />
              <Card.Divider />
              <Card.Content>
                {inquiries.map((inquiry) => (
                  <Box key={inquiry._id || inquiry.email} direction="vertical" marginBottom="12px">
                    <Text weight="bold">{inquiry.contactName} · {inquiry.service} · {inquiry.preferredDate}</Text>
                    <Text>
                      {inquiry.email} · {inquiry.dateStatus}
                      {inquiry.partySize ? ` · ${inquiry.partySize}` : ''}
                      {' · Carver: '}
                      {inquiry.carverState}
                    </Text>
                    <Text>{inquiry.message}</Text>
                  </Box>
                ))}
              </Card.Content>
            </Card>
          </Box>
        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default InquiriesPage;
