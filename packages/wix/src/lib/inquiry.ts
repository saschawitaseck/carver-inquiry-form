export type InquiryInput = {
  name?: string;
  email?: string;
  phone?: string;
  service?: string;
  preferredDate?: string;
  partySize?: string | number;
  budget?: string;
  message?: string;
  consent?: boolean | string;
  website?: string;
};

export type InquiryData = {
  name: string;
  email: string;
  phone: string;
  service: string;
  preferredDate: string;
  partySize: number | null;
  budget: string;
  message: string;
};

export type ValidationResult = {
  ok: boolean;
  spam: boolean;
  errors: Record<string, string>;
  data: InquiryData;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+().\-\s]{7,30}$/;

export function validateInquiry(input: InquiryInput, today: string): ValidationResult {
  const errors: Record<string, string> = {};
  const website = cleanText(input.website ?? '');
  if (website) {
    return { ok: false, spam: true, errors: { form: 'spam' }, data: emptyData() };
  }

  const name = cleanText(input.name ?? '');
  if (name.length < 2 || name.length > 80) {
    errors.name = 'name';
  }

  const email = String(input.email ?? '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 120) {
    errors.email = 'email';
  }

  const phone = cleanText(input.phone ?? '');
  if (phone && !PHONE.test(phone)) {
    errors.phone = 'phone';
  }

  const service = cleanText(input.service ?? '');
  if (service.length < 2 || service.length > 120) {
    errors.service = 'service';
  }

  const preferredDate = String(input.preferredDate ?? '').trim();
  if (!isDate(preferredDate)) {
    errors.preferredDate = 'preferredDate';
  } else if (preferredDate < today) {
    errors.preferredDate = 'preferredDatePast';
  }

  const partyRaw = String(input.partySize ?? '').trim();
  let partySize: number | null = null;
  if (partyRaw) {
    partySize = /^[0-9]{1,4}$/.test(partyRaw) ? Number(partyRaw) : 0;
    if (partySize < 1 || partySize > 2000) {
      errors.partySize = 'partySize';
    }
  }

  const budget = cleanText(input.budget ?? '');
  if (budget.length > 40) {
    errors.budget = 'budget';
  }

  const message = cleanMultiline(input.message ?? '');
  if (message.length > 2000) {
    errors.message = 'message';
  }

  const consent = input.consent === true || input.consent === '1' || input.consent === 'true';
  if (!consent) {
    errors.consent = 'consent';
  }

  return {
    ok: Object.keys(errors).length === 0,
    spam: false,
    errors,
    data: { name, email, phone, service, preferredDate, partySize, budget, message },
  };
}

export function dateStatus(date: string, unavailable: string[]): 'available' | 'unavailable' | 'invalid' {
  if (!isDate(date)) {
    return 'invalid';
  }
  return unavailable.includes(date) ? 'unavailable' : 'available';
}

export function parseUnavailableDates(raw: string): string[] {
  const dates = raw
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter((line) => isDate(line));
  return Array.from(new Set(dates)).sort();
}

export function dateLabel(label: string): string {
  const value = cleanText(label);
  if (value.length < 2 || value.length > 40) {
    return 'Preferred date';
  }
  return value;
}

export function isHttpsUrl(url: string): boolean {
  const value = url.trim();
  if (!value) {
    return true;
  }
  if (value.length > 300 || !/^https:\/\//i.test(value)) {
    return false;
  }
  try {
    const parsed = new URL(value);
    if (parsed.username || parsed.password) {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      return false;
    }
    return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(host);
  } catch {
    return false;
  }
}

export function isDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function cleanText(value: string): string {
  return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function cleanMultiline(value: string): string {
  return value.replace(/<[^>]*>/g, '').replace(/\r\n|\r/g, '\n').trim();
}

function emptyData(): InquiryData {
  return { name: '', email: '', phone: '', service: '', preferredDate: '', partySize: null, budget: '', message: '' };
}
