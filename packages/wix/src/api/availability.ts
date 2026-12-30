import type { APIRoute } from '@wix/custom-extensions/types';
import { auth } from '@wix/essentials';
import { items } from '@wix/data';
import { dateStatus } from '../lib/inquiry';
import { UNAVAILABLE_DATES_COLLECTION } from '../lib/collections';

export const GET: APIRoute = async ({ request }) => {
  try {
    await auth.getTokenInfo();
  } catch {
    return Response.json({ error: 'Missing site token.' }, { status: 401 });
  }

  const date = new URL(request.url).searchParams.get('date') || '';
  const elevatedQuery = auth.elevate(items.query);
  const result = await elevatedQuery(UNAVAILABLE_DATES_COLLECTION, {
    filter: { date },
    paging: { limit: 1 },
  });
  const unavailable = (result.items || []).map((item) => String(item.date || ''));
  const status = dateStatus(date, unavailable);

  return Response.json({ date, status }, { status: status === 'invalid' ? 400 : 200 });
};
