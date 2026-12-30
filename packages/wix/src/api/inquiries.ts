import type { APIRoute } from '@wix/custom-extensions/types';
import { auth } from '@wix/essentials';
import { items } from '@wix/data';
import { dateStatus, validateInquiry } from '../lib/inquiry';
import { INQUIRIES_COLLECTION, SETTINGS_COLLECTION, SETTINGS_ITEM_ID, UNAVAILABLE_DATES_COLLECTION } from '../lib/collections';

export const POST: APIRoute = async ({ request }) => {
  try {
    await auth.getTokenInfo();
  } catch {
    return Response.json({ ok: false, message: 'Missing site token.' }, { status: 401 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: 'Send the inquiry as JSON.' }, { status: 400 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const result = validateInquiry(
    {
      name: String(body.name ?? ''),
      email: String(body.email ?? ''),
      phone: String(body.phone ?? ''),
      service: String(body.service ?? ''),
      preferredDate: String(body.preferredDate ?? ''),
      partySize: String(body.partySize ?? ''),
      budget: String(body.budget ?? ''),
      message: String(body.message ?? ''),
      consent: Boolean(body.consent),
      website: String(body.website ?? ''),
    },
    today,
  );

  if (result.spam) {
    return Response.json({ ok: true });
  }
  if (!result.ok) {
    return Response.json({ ok: false, errors: result.errors }, { status: 400 });
  }

  const elevatedQuery = auth.elevate(items.query);
  const elevatedInsert = auth.elevate(items.insert);
  const unavailableResult = await elevatedQuery(UNAVAILABLE_DATES_COLLECTION, {
    filter: { date: result.data.preferredDate },
    paging: { limit: 1 },
  });
  const unavailable = (unavailableResult.items || []).map((item) => String(item.date || ''));
  const status = dateStatus(result.data.preferredDate, unavailable);

  const saved = await elevatedInsert(INQUIRIES_COLLECTION, {
    contactName: result.data.name,
    email: result.data.email,
    phone: result.data.phone,
    service: result.data.service,
    preferredDate: result.data.preferredDate,
    partySize: result.data.partySize,
    budget: result.data.budget,
    message: result.data.message,
    dateStatus: status,
    carverState: 'not_sent',
    source: 'widget',
  });

  const forward = await forwardToCarver(result.data, status);
  if (saved._id && forward !== 'skipped') {
    const elevatedUpdate = auth.elevate(items.update);
    await elevatedUpdate(INQUIRIES_COLLECTION, { ...saved, carverState: forward });
  }

  return Response.json({ ok: true, dateStatus: status }, { status: 201 });
};

async function forwardToCarver(
  data: { name: string; email: string; phone: string; service: string; preferredDate: string; partySize: number | null; budget: string; message: string },
  status: string,
): Promise<'sent' | 'failed' | 'skipped'> {
  try {
    const elevatedGet = auth.elevate(items.get);
    const settings = await elevatedGet(SETTINGS_COLLECTION, SETTINGS_ITEM_ID);
    const url = String(settings?.webhookUrl || '');
    const enabled = Boolean(settings?.carverEnabled);
    if (!enabled || !url) {
      return 'skipped';
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const secret = String(settings?.webhookSecret || '');
    if (secret) {
      headers.Authorization = `Bearer ${secret}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        source: 'wix',
        name: data.name,
        email: data.email,
        phone: data.phone,
        service: data.service,
        preferredDate: data.preferredDate,
        partySize: data.partySize,
        budget: data.budget,
        message: data.message,
        dateStatus: status,
      }),
    });

    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
