/* Public organisation contact details; private user profile numbers are never used. */
(() => {
  'use strict';
  const actions = [...document.querySelectorAll('[data-nge-contact-action]')];
  if (!actions.length) return;

  const validNumber = value => {
    const raw = String(value || '').trim();
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) return null;
    return {digits, tel: raw.startsWith('+') ? `+${digits}` : digits};
  };
  fetch('/api/public-contact', {credentials: 'same-origin', cache: 'no-store'})
    .then(response => {
      if (!response.ok) throw new Error('Public contact unavailable');
      return response.json();
    })
    .then(data => {
      const call = validNumber(data.phone);
      const whatsapp = validNumber(data.whatsapp);
      actions.forEach(link => {
        const isCall = link.dataset.ngeContactAction === 'call';
        const number = isCall ? call : whatsapp;
        if (!number) return; // preserve the accessible pre-rendered link
        link.href = isCall ? `tel:${number.tel}` : `https://wa.me/${number.digits}`;
        link.title = isCall ? 'Call Nahid Global Education' : 'Message Nahid Global Education on WhatsApp';
        if (isCall) {
          link.removeAttribute('target');
          link.removeAttribute('rel');
        } else {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
      });
    })
    .catch(() => { /* Retain the working tel: and wa.me links rendered in HTML. */ });
})();
