import type { APIRoute } from '@wix/custom-extensions/types';
import { auth } from '@wix/essentials';
import { items } from '@wix/data';
import { isHttpsUrl, parseUnavailableDates } from '../lib/inquiry';
import { INQUIRIES_COLLECTION, SETTINGS_COLLECTION, SETTINGS_ITEM_ID, UNAVAILABLE_DATES_COLLECTION } from '../lib/collections';

async function requireOwner(): Promise<Response | null> {
  try {
    const token = await auth.getTokenInfo();
    if (token.subjectType !== 'USER') {
      return Response.json({ error: 'Only the site owner or a collaborator can open this.' }, { status: 403 });
    }
    return null;
  } catch {
    return Response.json({ error: 'Sign in to the dashboard and try again.' }, { status: 401 });
  }
}

export const GET: APIRoute = async () => {
  const denied = await requireOwner();
  if (denied) {
    return denied;
  }

  const elevatedQuery = auth.elevate(items.query);
  const elevatedGet = auth.elevate(items.get);
  const inquiries = await elevatedQuery(INQUIRIES_COLLECTION, {
    sort: [{ fieldName: '_createdDate', order: 'DESC' }],
    paging: { limit: 50 },
  });
  const dates = await elevatedQuery(UNAVAILABLE_DATES_COLLECTION, {
    sort: [{ fieldName: 'date', order: 'ASC' }],
    paging: { limit: 200 },
  });

  let settings: Record<string, unknown> | null = null;
  try {
    settings = await elevatedGet(SETTINGS_COLLECTION, SETTINGS_ITEM_ID);
  } catch {
    settings = null;
  }

  return Response.json({
    inquiries: inquiries.items || [],
    unavailableDates: (dates.items || []).map((item) => String(item.date || '')).filter(Boolean),
    settings: {
      notifyEmail: String(settings?.notifyEmail || ''),
      carverEnabled: Boolean(settings?.carverEnabled),
      webhookUrl: String(settings?.webhookUrl || ''),
      hasSecret: Boolean(settings?.webhookSecret),
    },
  });
};

export const POST: APIRoute = async ({ request }) => {
  const denied = await requireOwner();
  if (denied) {
    return denied;
  }

  const body = await request.json();
  const webhookUrl = String(body.webhookUrl || '').trim();
  if (!isHttpsUrl(webhookUrl)) {
    return Response.json({ error: 'The Carver webhook must be a public HTTPS URL.' }, { status: 400 });
  }

  const elevatedGet = auth.elevate(items.get);
  const elevatedInsert = auth.elevate(items.insert);
  const elevatedUpdate = auth.elevate(items.update);
  let existing: Record<string, unknown> | null = null;
  try {
    existing = await elevatedGet(SETTINGS_COLLECTION, SETTINGS_ITEM_ID);
  } catch {
    existing = null;
  }

  const secretInput = String(body.webhookSecret || '');
  const next = {
    _id: SETTINGS_ITEM_ID,
    notifyEmail: String(body.notifyEmail || '').trim(),
    carverEnabled: Boolean(body.carverEnabled) && webhookUrl !== '',
    webhookUrl,
    webhookSecret: body.clearSecret ? '' : secretInput || String(existing?.webhookSecret || ''),
  };

  if (existing) {
    await elevatedUpdate(SETTINGS_COLLECTION, next);
  } else {
    await elevatedInsert(SETTINGS_COLLECTION, next);
  }

  if (typeof body.unavailableDatesText === 'string') {
    await replaceUnavailableDates(body.unavailableDatesText);
  }

  return Response.json({ ok: true });
};

async function replaceUnavailableDates(raw: string) {
  const wanted = parseUnavailableDates(raw);
  const elevatedQuery = auth.elevate(items.query);
  const elevatedInsert = auth.elevate(items.insert);
  const elevatedRemove = auth.elevate(items.remove);
  const current = await elevatedQuery(UNAVAILABLE_DATES_COLLECTION, { paging: { limit: 200 } });
  const existing = current.items || [];

  for (const item of existing) {
    const date = String(item.date || '');
    if (item._id && !wanted.includes(date)) {
      await elevatedRemove(UNAVAILABLE_DATES_COLLECTION, String(item._id));
    }
  }

  const have = new Set(existing.map((item) => String(item.date || '')));
  for (const date of wanted) {
    if (!have.has(date)) {
      await elevatedInsert(UNAVAILABLE_DATES_COLLECTION, { date, label: 'Unavailable' });
    }
  }
}
