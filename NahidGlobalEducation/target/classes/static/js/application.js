document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = await VPA.protect();
    const id = VPA.query('id');
    if (!id) throw new Error('An application ID is required in the page URL.');
    const app = await VPA.api(`/api/applications/${encodeURIComponent(id)}`);
    document.getElementById('application-heading').textContent = `Application #${app.applicationId}`;
    document.getElementById('application-summary').innerHTML = `
      <div><span>Visa category</span><strong>${VPA.escapeHtml(app.visaTypeName)}</strong></div>
      <div><span>Destination</span><strong>${VPA.escapeHtml(app.destinationCountry)}</strong></div>
      <div><span>Nationality</span><strong>${VPA.escapeHtml(app.applicantNationality)}</strong></div>
      <div><span>Status</span><strong>${VPA.statusPill(app.currentStatus)}</strong></div>
      <div><span>Service fee</span><strong>${VPA.money(app.serviceFee, app.currencyCode)}</strong></div>
      <div><span>Processing time</span><strong>${VPA.escapeHtml(app.processingTime || 'Not specified')}</strong></div>`;
    const d = app.details || {};
    for (const key of ['passportNumber','passportIssueDate','passportExpiryDate','dateOfBirth','gender','maritalStatus','occupation','residentialAddress','travelPurpose','expectedArrivalDate','additionalInfo']) {
      const el = document.getElementById(key); if (el && d[key]) el.value = d[key];
    }
    const draft = app.currentStatus === 'DRAFT' && user.roles?.includes('USER');
    document.querySelectorAll('#details-form input, #details-form select, #details-form textarea').forEach(el => el.disabled = !draft);
    document.getElementById('save-details').hidden = !draft;
    document.getElementById('submit-application').hidden = !draft;
    document.getElementById('edit-notice').textContent = draft ? 'Save your details and upload every required document before submitting.' : 'This application is no longer a draft. Its details are read-only.';
    document.getElementById('details-form').addEventListener('submit', async e => {
      e.preventDefault();
      const body = {};
      ['passportNumber','passportIssueDate','passportExpiryDate','dateOfBirth','gender','maritalStatus','occupation','residentialAddress','travelPurpose','expectedArrivalDate','additionalInfo'].forEach(k => body[k] = document.getElementById(k).value.trim() || null);
      try { await VPA.api(`/api/applications/${id}`, { method:'PUT', body }); VPA.toast('Application details saved.', 'success'); }
      catch (error) { VPA.toast(error.message, 'error'); }
    });
    document.getElementById('submit-application').addEventListener('click', async () => {
      if (!confirm('Submit this application? You will not be able to edit its draft details afterward.')) return;
      try { await VPA.api(`/api/applications/${id}/submit`, { method:'POST' }); VPA.toast('Application submitted.', 'success'); location.reload(); }
      catch (error) { VPA.toast(error.message, 'error'); }
    });
    document.getElementById('documents-link').href = `/documents.html?applicationId=${id}`;
    document.getElementById('payments-link').href = `/payments.html?applicationId=${id}`;
    const history = await VPA.api(`/api/applications/${id}/status-history`);
    document.getElementById('history-list').innerHTML = history.length ? history.map(h => `<li><div class="timeline-marker"></div><div><strong>${VPA.escapeHtml(h.status.replaceAll('_',' '))}</strong><small>${VPA.formatDate(h.updatedAt)}</small><p>${VPA.escapeHtml(h.statusNote || '')}</p><small>${VPA.escapeHtml(h.updatedBy || 'System / Applicant')}</small></div></li>`).join('') : '<li>No history yet.</li>';
  } catch (error) { VPA.toast(error.message, 'error'); }
});
