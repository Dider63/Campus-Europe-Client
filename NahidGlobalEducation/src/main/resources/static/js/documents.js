document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = await VPA.protect();
    const appId = VPA.query('applicationId');
    if (!appId) throw new Error('Open this page from a specific application so its documents can be managed.');
    document.getElementById('application-id').value = appId;
    const application = await VPA.api(`/api/applications/${appId}`);
    document.getElementById('documents-title').textContent = `Documents · Application #${appId}`;
    const checklist = await VPA.api(`/api/visa-rules/${application.visaRuleId}/checklist`);
    VPA.fillSelect(document.getElementById('checklistItemId'), checklist, 'checklistItemId', 'itemName', 'General / unlinked document');
    document.getElementById('checklist-info').innerHTML = checklist.map(c => `<div class="check-row"><span>${VPA.escapeHtml(c.itemName)} ${c.isRequired === 'Y' ? '<b class="required">Required</b>' : '<b class="optional">Optional</b>'}</span><small>${VPA.escapeHtml(c.instructions || c.itemDescription || '')}</small></div>`).join('');
    const isApplicant = user.roles?.includes('USER');
    const isDraftApplicant = isApplicant && application.currentStatus === 'DRAFT';
    document.getElementById('upload-panel').hidden = !isDraftApplicant;
    async function loadDocs() {
      const docs = await VPA.api(`/api/applications/${appId}/documents`);
      if (isApplicant && !isDraftApplicant) {
        const latest = new Map();
        for (const d of docs) {
          const key = d.checklistItemId == null ? '__GENERAL__' : String(d.checklistItemId);
          if (!latest.has(key)) latest.set(key, d);
        }
        const corrections = [...latest.values()].filter(d => ['REJECTED','NEEDS_CORRECTION'].includes(d.reviewStatus));
        const panel = document.getElementById('upload-panel');
        panel.hidden = corrections.length === 0 || !['SUBMITTED','UNDER_REVIEW'].includes(application.currentStatus);
        const select = document.getElementById('checklistItemId');
        if (corrections.length) {
          select.innerHTML = '<option value="">Choose a correction item</option>' + corrections.map(d => `<option value="${d.checklistItemId == null ? '__GENERAL__' : VPA.escapeHtml(d.checklistItemId)}">${VPA.escapeHtml(d.itemName || 'General / unlinked document')}</option>`).join('');
          document.getElementById('checklist-info').innerHTML = corrections.map(d => `<div class="check-row"><span>${VPA.escapeHtml(d.itemName || 'General document')} <b class="required">Correction requested</b></span><small>${VPA.escapeHtml(d.reviewNote || 'Upload a replacement file for this item.')}</small></div>`).join('');
        }
      }
      VPA.renderTable('#documents-table', ['Document','Checklist item','Uploaded','Review status','Note','File'], docs,
        d => `<tr><td>${VPA.escapeHtml(d.fileName)}</td><td>${VPA.escapeHtml(d.itemName || 'General')}</td><td>${VPA.formatDate(d.uploadDate)}</td><td>${VPA.statusPill(d.reviewStatus)}</td><td>${VPA.escapeHtml(d.reviewNote || '—')}</td><td><a class="table-link" href="/api/documents/${d.documentId}/download">Download</a>${user.roles?.some(r=>['CONSULTANT','ADMIN'].includes(r)) ? `<select class="inline-select" data-review="${d.documentId}"><option value="">Review…</option><option>ACCEPTED</option><option>REJECTED</option><option>NEEDS_CORRECTION</option><option>PENDING</option></select>` : ''}</td></tr>`);
      document.querySelectorAll('[data-review]').forEach(sel => sel.addEventListener('change', async () => {
        if (!sel.value) return;
        const needsNote = ['REJECTED','NEEDS_CORRECTION'].includes(sel.value);
        const note = prompt(needsNote ? 'Explain what the applicant must correct (required):' : 'Optional review note:');
        if (note === null || (needsNote && !note.trim())) { sel.value = ''; return; }
        try { await VPA.api(`/api/documents/${sel.dataset.review}/review`, { method:'PUT', body:{ reviewStatus:sel.value, reviewNote:note } }); VPA.toast('Document review saved.', 'success'); await loadDocs(); }
        catch (error) { VPA.toast(error.message, 'error'); }
      }));
    }
    document.getElementById('upload-form').addEventListener('submit', async e => {
      e.preventDefault();
      const files = Array.from(document.getElementById('file').files);
      if (!files.length) return VPA.toast('Choose one or more files first.', 'error');
      const checklistValue = document.getElementById('checklistItemId').value;
      try { for (const file of files) { const upload = new FormData(); upload.append('file', file); if (checklistValue && checklistValue !== '__GENERAL__') upload.append('checklistItemId', checklistValue); await VPA.api(`/api/applications/${appId}/documents`, { method:'POST', body:upload }); } e.target.reset(); VPA.toast(`${files.length} document(s) uploaded.`, 'success'); await loadDocs(); }
      catch (error) { VPA.toast(error.message, 'error'); }
    });
    await loadDocs();
  } catch (error) { VPA.toast(error.message, 'error'); }
});
