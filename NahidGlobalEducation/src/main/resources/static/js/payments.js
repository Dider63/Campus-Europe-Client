document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = await VPA.protect();
    const appId = VPA.query('applicationId');
    const staff = user.roles?.some(r => ['CONSULTANT','ADMIN'].includes(r));
    const applicationSelect = document.getElementById('application-id');
    const applications = await VPA.api('/api/applications');
    applicationSelect.innerHTML = `<option value="">${applications.length ? 'Choose an application' : 'No applications available'}</option>` + applications.map(a => {
      const who = a.applicantName ? `${a.applicantName} · ` : '';
      const visa = a.visaTypeName || 'Visa';
      const destination = a.destinationCountry || 'Destination not specified';
      const label = `${who}${visa} · ${destination} (Application #${a.applicationId})`;
      return `<option value="${VPA.escapeHtml(a.applicationId)}">${VPA.escapeHtml(label)}</option>`;
    }).join('');
    if (appId && applications.some(a => String(a.applicationId) === appId)) applicationSelect.value = appId;
    else if (appId) VPA.toast('The requested application is not available to your account.', 'error');
    document.getElementById('record-payment-panel').hidden = !staff;
    async function load() {
      const id = document.getElementById('application-id').value.trim();
      if (!id) {
        document.getElementById('payment-summary').innerHTML = '';
        VPA.renderTable('#payments-table', ['Invoice','Date','Service fee','Amount paid','Status','Method','Actions'], []);
        return;
      }
      const [application, rows] = await Promise.all([
        VPA.api(`/api/applications/${encodeURIComponent(id)}`),
        VPA.api(`/api/applications/${encodeURIComponent(id)}/payments`)
      ]);
      const fee = Number(application.serviceFee || rows[0]?.serviceFee || 0);
      const recognizedPaid = rows.filter(p => ['PARTIAL','PAID'].includes(p.paymentStatus)).reduce((sum,p) => sum + Number(p.amountPaid || 0), 0);
      const currency = application.currencyCode || rows[0]?.currencyCode || '';
      document.getElementById('payment-summary').innerHTML = [
        ['Service fee', VPA.money(fee, currency)], ['Amount paid', VPA.money(recognizedPaid, currency)],
        ['Remaining amount', VPA.money(Math.max(0, fee - recognizedPaid), currency)]
      ].map(([label,value]) => `<article class="stat-card"><span>${label}</span><strong>${value}</strong></article>`).join('');
      VPA.renderTable('#payments-table', ['Invoice','Date','Service fee','Amount paid','Status','Method','Actions'], rows,
        p => `<tr><td>${VPA.escapeHtml(p.invoiceNumber || '—')}</td><td>${VPA.formatDate(p.paymentDate)}</td><td>${VPA.money(p.serviceFee,p.currencyCode)}</td><td>${VPA.money(p.amountPaid,p.currencyCode)}</td><td>${VPA.statusPill(p.paymentStatus)}</td><td>${VPA.escapeHtml(p.paymentMethod || '—')}</td><td><button class="button button-ghost button-small" data-invoice="${p.paymentId}">View / print</button> ${staff ? `<button class="button button-small" data-edit-payment="${p.paymentId}" data-amount="${VPA.escapeHtml(p.amountPaid)}" data-status="${VPA.escapeHtml(p.paymentStatus)}" data-method="${VPA.escapeHtml(p.paymentMethod || '')}" data-reference="${VPA.escapeHtml(p.transactionReference || '')}">Update</button>` : ''}</td></tr>`);
      document.querySelectorAll('[data-edit-payment]').forEach(btn => btn.addEventListener('click', async () => {
        const amountPaid = prompt('Recorded amount paid:', btn.dataset.amount);
        if (amountPaid === null) return;
        const paymentStatus = prompt('Status (PENDING, PARTIAL, PAID, FAILED, REFUNDED, CANCELLED):', btn.dataset.status);
        if (paymentStatus === null) return;
        const paymentMethod = prompt('Payment method:', btn.dataset.method);
        if (paymentMethod === null) return;
        const transactionReference = prompt('Transaction reference:', btn.dataset.reference);
        if (transactionReference === null) return;
        try {
          await VPA.api(`/api/payments/${btn.dataset.editPayment}`, { method:'PUT', body:{ amountPaid:Number(amountPaid), paymentStatus:paymentStatus.trim().toUpperCase(), paymentMethod:paymentMethod.trim() || null, transactionReference:transactionReference.trim() || null } });
          VPA.toast('Payment record updated.', 'success'); await load();
        } catch (error) { VPA.toast(error.message, 'error'); }
      }));
      document.querySelectorAll('[data-invoice]').forEach(btn => btn.addEventListener('click', async () => {
        try {
          const invoice = await VPA.api(`/api/payments/${btn.dataset.invoice}/invoice`);
          const w = window.open('', '_blank', 'width=760,height=780');
          if (!w) return VPA.toast('Allow pop-ups to open the printable invoice.', 'error');
          w.document.write(`<html><head><title>Invoice ${VPA.escapeHtml(invoice.invoiceNumber)}</title><style>body{font:16px Arial;padding:40px;color:#1b3654}h1{color:#123d72}.line{border-bottom:1px solid #ddd;padding:12px 0}button{padding:10px 18px;margin-top:24px}</style></head><body><h1>Nahid Global Education</h1><h2>Payment invoice</h2><div class="line"><b>Invoice:</b> ${VPA.escapeHtml(invoice.invoiceNumber)}</div><div class="line"><b>Applicant:</b> ${VPA.escapeHtml(invoice.applicantName)}</div><div class="line"><b>Email:</b> ${VPA.escapeHtml(invoice.applicantEmail)}</div><div class="line"><b>Application:</b> #${VPA.escapeHtml(invoice.applicationId)}</div><div class="line"><b>Visa:</b> ${VPA.escapeHtml(invoice.visaTypeName)} · ${VPA.escapeHtml(invoice.destinationCountry)}</div><div class="line"><b>Date:</b> ${VPA.formatDate(invoice.paymentDate)}</div><div class="line"><b>Service fee:</b> ${VPA.money(invoice.serviceFee,invoice.currencyCode)}</div><div class="line"><b>Amount recorded:</b> ${VPA.money(invoice.amountPaid,invoice.currencyCode)}</div><div class="line"><b>Status:</b> ${VPA.escapeHtml(invoice.paymentStatus)}</div><p>This invoice records an offline/manual payment entry. It is not a payment gateway receipt.</p><button onclick="window.print()">Print invoice</button></body></html>`);
          w.document.close();
        } catch (error) { VPA.toast(error.message, 'error'); }
      }));
    }
    document.getElementById('load-payments').addEventListener('click', () => load().catch(e => VPA.toast(e.message, 'error')));
    applicationSelect.addEventListener('change', () => load().catch(e => VPA.toast(e.message, 'error')));
    document.getElementById('payment-form').addEventListener('submit', async e => {
      e.preventDefault();
      const id = document.getElementById('application-id').value.trim();
      if (!id) { VPA.toast('Choose an application first.', 'error'); return; }
      try { await VPA.api(`/api/applications/${id}/payments`, { method:'POST', body:{ amountPaid:Number(document.getElementById('amountPaid').value), paymentMethod:document.getElementById('paymentMethod').value, transactionReference:document.getElementById('transactionReference').value.trim() || null } }); VPA.toast('Manual payment record created.', 'success'); e.target.reset(); await load(); }
      catch (error) { VPA.toast(error.message, 'error'); }
    });
    if (applicationSelect.value) await load();
  } catch (error) { VPA.toast(error.message, 'error'); }
});
