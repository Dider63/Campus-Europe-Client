document.addEventListener('DOMContentLoaded', async () => {
  try {
    await VPA.protect(['CONSULTANT','ADMIN']);
    async function load() {
      const p = new URLSearchParams();
      const status = document.getElementById('status-filter').value;
      const q = document.getElementById('search-query').value.trim();
      if (status) p.set('status', status); if (q) p.set('q', q);
      const rows = await VPA.api('/api/staff/applications?' + p.toString());
      VPA.renderTable('#review-table', ['Application','Applicant','Visa','Destination','Date','Status','Last note','Actions'], rows,
        r => `<tr><td>#${VPA.escapeHtml(r.applicationId)}</td><td>${VPA.escapeHtml(r.applicantName)}<small>${VPA.escapeHtml(r.applicantEmail)}</small></td><td>${VPA.escapeHtml(r.visaTypeName)}</td><td>${VPA.escapeHtml(r.destinationCountry)}</td><td>${VPA.formatDate(r.applicationDate)}</td><td>${VPA.statusPill(r.currentStatus)}</td><td>${VPA.escapeHtml(r.lastStatusNote || '—')}</td><td><a class="table-link" href="/application.html?id=${r.applicationId}">Open</a> · <a class="table-link" href="/documents.html?applicationId=${r.applicationId}">Documents</a> · <a class="table-link" href="/payments.html?applicationId=${r.applicationId}">Payments</a></td></tr>`);
      document.getElementById('applicationId').value = rows[0]?.applicationId || '';
    }
    document.getElementById('search-form').addEventListener('submit', e => { e.preventDefault(); load().catch(err => VPA.toast(err.message, 'error')); });
    document.getElementById('status-form').addEventListener('submit', async e => {
      e.preventDefault();
      try { await VPA.api(`/api/staff/applications/${document.getElementById('applicationId').value}/status`, { method:'PUT', body:{ status:document.getElementById('newStatus').value, note:document.getElementById('statusNote').value.trim() || null } }); VPA.toast('Application status updated.', 'success'); document.getElementById('statusNote').value=''; await load(); }
      catch (error) { VPA.toast(error.message, 'error'); }
    });
    await load();
  } catch (error) { VPA.toast(error.message, 'error'); }
});
