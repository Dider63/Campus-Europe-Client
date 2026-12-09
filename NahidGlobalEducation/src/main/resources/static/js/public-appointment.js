/* Account-free appointment request form for the public homepage. */
(() => {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('nge-public-appointment-form');
    if (!form) return;

    const status = document.getElementById('nge-appointment-status');
    const submit = document.getElementById('nge-appointment-submit');
    const dateInput = document.getElementById('nge-appointment-date');
    const timeInput = document.getElementById('nge-appointment-time');
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = localDate;

    function message(text, type) {
      status.textContent = text;
      status.dataset.state = type || 'info';
    }
    async function loadCsrf() {
      const response = await fetch('/api/auth/csrf', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.data?.token) throw new Error(payload?.message || 'Could not start a secure booking session. Refresh the page and try again.');
      return { header: payload.data.headerName || 'X-XSRF-TOKEN', token: payload.data.token };
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const honeypot = form.elements.namedItem('website');
      if (honeypot?.value) return;
      const requestedDatetime = `${dateInput.value}T${timeInput.value}`;
      submit.disabled = true;
      submit.setAttribute('aria-busy', 'true');
      message('Sending your appointment request…', 'info');
      try {
        const csrf = await loadCsrf();
        const response = await fetch('/api/public/appointments', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            [csrf.header]: csrf.token
          },
          body: JSON.stringify({
            name: document.getElementById('nge-appointment-name').value.trim(),
            email: document.getElementById('nge-appointment-email').value.trim(),
            requestedDatetime,
            website: honeypot?.value || ''
          })
        });
        const payload = await response.json().catch(() => null);
        if (!response.ok || payload?.success === false) {
          throw new Error(payload?.message || `Your request could not be submitted (HTTP ${response.status}).`);
        }
        const confirmation = payload?.data?.message || 'Your request has been received. Our team will confirm it and email your meeting link.';
        message(confirmation, 'success');
        form.reset();
        dateInput.min = localDate;
      } catch (error) {
        message(error.message || 'Unable to submit your request. Please try again.', 'error');
      } finally {
        submit.disabled = false;
        submit.removeAttribute('aria-busy');
      }
    });
  });
})();
