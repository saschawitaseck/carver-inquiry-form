import { httpClient } from '@wix/essentials';

const OBSERVED = [
  'heading',
  'intro',
  'button-label',
  'success-message',
  'accent-color',
  'date-label',
  'show-phone',
  'show-party-size',
  'show-budget',
  'show-message',
] as const;

class InquiryForm extends HTMLElement {
  static get observedAttributes() {
    return [...OBSERVED];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this.render();
    }
  }

  private apiBase() {
    return new URL(import.meta.url).origin;
  }

  private shown(name: string) {
    return this.getAttribute(name) !== 'false';
  }

  private render() {
    const heading = this.getAttribute('heading') || 'Send an inquiry';
    const intro = this.getAttribute('intro') || 'Tell us the service, the date, and how to reach you.';
    const button = this.getAttribute('button-label') || 'Send inquiry';
    const accent = this.getAttribute('accent-color') || '#3e4a3a';
    const dateLabel = this.getAttribute('date-label') || 'Preferred date';
    const showPhone = this.shown('show-phone');
    const showPartySize = this.shown('show-party-size');
    const showBudget = this.shown('show-budget');
    const showMessage = this.shown('show-message');

    this.innerHTML = `
      <style>
        .cif { font-family: Georgia, "Times New Roman", serif; color: #1c1915; max-width: 36rem; }
        .cif form { background: #f7f3ec; border: 1px solid #d9d1c3; padding: 1.1rem; }
        .cif h2 { font-size: 1.45rem; margin: 0 0 0.4rem; }
        .cif p { margin: 0 0 0.9rem; }
        .cif label { display: block; font-family: system-ui, sans-serif; font-size: 0.92rem; margin-bottom: 0.3rem; }
        .cif input, .cif textarea { box-sizing: border-box; width: 100%; padding: 0.5rem; border: 1px solid #d9d1c3; font: inherit; }
        .cif input:focus, .cif textarea:focus, .cif button:focus { outline: 2px solid ${escapeAttr(accent)}; outline-offset: 2px; }
        .cif .row { margin-bottom: 0.85rem; }
        .cif button { background: ${escapeAttr(accent)}; color: #fff; border: 0; padding: 0.65rem 1rem; font-family: system-ui, sans-serif; cursor: pointer; }
        .cif .status { font-family: system-ui, sans-serif; font-size: 0.9rem; min-height: 1.2rem; }
        .cif .hp { position: absolute; left: -10000px; height: 1px; overflow: hidden; }
        @media (max-width: 480px) { .cif form { padding: 0.85rem; } }
      </style>
      <div class="cif">
        <form>
          <h2>${escapeHtml(heading)}</h2>
          <p>${escapeHtml(intro)}</p>
          <div class="hp" aria-hidden="true">
            <label>Website <input name="website" tabindex="-1" autocomplete="off" /></label>
          </div>
          <div class="row"><label for="cif-name">Your name</label><input id="cif-name" name="name" required maxlength="80" autocomplete="name" /></div>
          <div class="row"><label for="cif-email">Email</label><input id="cif-email" name="email" type="email" required maxlength="120" autocomplete="email" /></div>
          ${showPhone ? '<div class="row"><label for="cif-phone">Phone (optional)</label><input id="cif-phone" name="phone" type="tel" maxlength="30" autocomplete="tel" /></div>' : ''}
          <div class="row"><label for="cif-service">Service wanted</label><input id="cif-service" name="service" required maxlength="120" /></div>
          <div class="row"><label for="cif-date">${escapeHtml(dateLabel)}</label><input id="cif-date" name="preferredDate" type="date" required /><div class="status" data-availability role="status"></div></div>
          ${showPartySize ? '<div class="row"><label for="cif-party">Party size or quantity (optional)</label><input id="cif-party" name="partySize" type="number" min="1" max="2000" /></div>' : ''}
          ${showBudget ? '<div class="row"><label for="cif-budget">Budget (optional)</label><input id="cif-budget" name="budget" maxlength="40" /></div>' : ''}
          ${showMessage ? '<div class="row"><label for="cif-message">Message (optional)</label><textarea id="cif-message" name="message" rows="4" maxlength="2000"></textarea></div>' : ''}
          <div class="row"><label><input name="consent" type="checkbox" required /> I agree that this business may use these details to reply to this inquiry.</label></div>
          <button type="submit">${escapeHtml(button)}</button>
          <p class="status" data-status role="status" aria-live="polite"></p>
        </form>
      </div>
    `;

    const form = this.querySelector('form');
    const dateInput = this.querySelector<HTMLInputElement>('#cif-date');
    const availability = this.querySelector('[data-availability]');
    const status = this.querySelector('[data-status]');
    if (!form || !dateInput || !availability || !status) {
      return;
    }

    dateInput.addEventListener('change', () => {
      void this.checkDate(dateInput.value, availability);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.submit(form, status);
    });
  }

  private async checkDate(date: string, availability: Element) {
    availability.textContent = '';
    if (!date) {
      return;
    }
    try {
      const response = await httpClient.fetchWithAuth(`${this.apiBase()}/availability?date=${encodeURIComponent(date)}`);
      const body = await response.json();
      if (!response.ok || body.status === 'invalid') {
        availability.textContent = 'Enter a valid date.';
        return;
      }
      availability.textContent = body.status === 'unavailable'
        ? 'This date is unavailable. You can still send the inquiry and the business will reply.'
        : 'This date is available.';
    } catch {
      availability.textContent = '';
    }
  }

  private async submit(form: HTMLFormElement, status: Element) {
    const data = new FormData(form);
    status.textContent = '';
    try {
      const response = await httpClient.fetchWithAuth(`${this.apiBase()}/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(data.get('name') || ''),
          email: String(data.get('email') || ''),
          phone: String(data.get('phone') || ''),
          service: String(data.get('service') || ''),
          preferredDate: String(data.get('preferredDate') || ''),
          partySize: String(data.get('partySize') || ''),
          budget: String(data.get('budget') || ''),
          message: String(data.get('message') || ''),
          consent: data.get('consent') === 'on',
          website: String(data.get('website') || ''),
        }),
      });
      const body = await response.json();
      if (response.ok && body.ok) {
        form.reset();
        status.textContent = this.getAttribute('success-message') || 'Thank you. Your inquiry has been received and the business will reply by email.';
        return;
      }
      status.textContent = 'The inquiry could not be sent. Check the fields and try again.';
    } catch {
      status.textContent = 'The inquiry could not be sent. Check the fields and try again.';
    }
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#3e4a3a';
}

export default InquiryForm;
