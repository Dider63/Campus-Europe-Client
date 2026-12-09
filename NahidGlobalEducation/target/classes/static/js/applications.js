document.addEventListener('DOMContentLoaded', async () => {
  try {
    await VPA.protect(['USER']);
    const rules = await VPA.api('/api/visa-catalog');
    VPA.fillSelect(document.getElementById('visaRuleId'), rules, 'visaRuleId', 'visaTypeName', 'Choose a visa option');
    const ruleId = VPA.query('ruleId'); if (ruleId) document.getElementById('visaRuleId').value = ruleId;
    async function load() {
      const rows = await VPA.api('/api/applications');
      VPA.renderTable('#applications-table', ['ID','Visa type','Destination','Applied','Status','Fee','Action'], rows,
        r => `<tr><td>#${VPA.escapeHtml(r.applicationId)}</td><td>${VPA.escapeHtml(r.visaTypeName)}</td><td>${VPA.escapeHtml(r.destinationCountry)}</td><td>${VPA.formatDate(r.applicationDate)}</td><td>${VPA.statusPill(r.currentStatus)}</td><td>${VPA.money(r.serviceFee,r.currencyCode)}</td><td><a class="table-link" href="/application.html?id=${encodeURIComponent(r.applicationId)}">Open</a></td></tr>`);
    }
    document.getElementById('create-application').addEventListener('submit', async e => {
      e.preventDefault();
      try {
        const created = await VPA.api('/api/applications', { method:'POST', body:{ visaRuleId:Number(document.getElementById('visaRuleId').value) } });
        VPA.toast(`Draft #${created.applicationId} created.`, 'success');
        location.href = `/application.html?id=${created.applicationId}`;
      } catch (error) { VPA.toast(error.message, 'error'); }
    });
    await load();
  } catch (error) { VPA.toast(error.message, 'error'); }
});
