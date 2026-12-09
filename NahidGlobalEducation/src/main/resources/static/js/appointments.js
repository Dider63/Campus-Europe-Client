document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = await VPA.protect();
    const isApplicant = user.roles?.includes('USER');
    let meetConfigured = false;
    document.getElementById('appointment-request-panel').hidden = !isApplicant;
    async function load() {
      const rows = await VPA.api('/api/appointments');
      VPA.renderTable('#appointments-table', ['Applicant / Email','Requested','Confirmed','Duration','Status','Meeting details','Action'], rows, r => {
        const staff = user.roles?.some(x => ['CONSULTANT','ADMIN'].includes(x));
        const confirmAction = staff && r.appointmentStatus === 'REQUESTED' ? `<button class="button button-small" data-confirm="${r.appointmentId}">Confirm</button>` : '';
        const completeAction = staff && r.appointmentStatus === 'CONFIRMED' ? `<button class="button button-small" data-complete="${r.appointmentId}">Complete</button>` : '';
        const cancelAction = ((staff && ['REQUESTED','CONFIRMED'].includes(r.appointmentStatus)) || (isApplicant && r.appointmentStatus === 'REQUESTED')) ? `<button class="button button-ghost button-small" data-cancel="${r.appointmentId}">Cancel</button>` : '';
        const action = [confirmAction, completeAction, cancelAction].filter(Boolean).join(' ') || '—';
        return `<tr><td><strong>${VPA.escapeHtml(r.applicantName)}</strong><br><small>${VPA.escapeHtml(r.applicantEmail || '')}</small></td><td>${VPA.formatDate(r.requestedDatetime)}</td><td>${VPA.formatDate(r.confirmedDatetime)}</td><td>${VPA.escapeHtml(r.durationMinutes)} min</td><td>${VPA.statusPill(r.appointmentStatus)}</td><td>${r.meetingLink ? `<a class="table-link" href="${VPA.escapeHtml(r.meetingLink)}" target="_blank" rel="noopener">Open</a>` : '—'}</td><td>${action}</td></tr>`;
      });
      document.querySelectorAll('[data-confirm]').forEach(btn => btn.addEventListener('click', async () => {
        const meetingLink = meetConfigured ? '' : prompt('Google Meet OAuth is not configured. Paste an existing Google Meet URL to confirm:');
        if (meetingLink === null || (!meetConfigured && !meetingLink.trim())) return;
        try { await VPA.api(`/api/appointments/${btn.dataset.confirm}/confirm`, { method:'PUT', body:{ meetingLink } }); VPA.toast('Appointment confirmed with a meeting link.', 'success'); await load(); }
        catch (error) { VPA.toast(error.message, 'error'); }
      }));
      document.querySelectorAll('[data-complete]').forEach(btn => btn.addEventListener('click', async () => {
        if (!confirm('Mark this confirmed appointment as completed?')) return;
        try { await VPA.api(`/api/appointments/${btn.dataset.complete}/complete`, { method:'PUT' }); VPA.toast('Appointment marked completed.', 'success'); await load(); }
        catch (error) { VPA.toast(error.message, 'error'); }
      }));
      document.querySelectorAll('[data-cancel]').forEach(btn => btn.addEventListener('click', async () => {
        if (!confirm('Cancel this appointment?')) return;
        try { await VPA.api(`/api/appointments/${btn.dataset.cancel}/cancel`, { method:'PUT' }); VPA.toast('Appointment cancelled.', 'success'); await load(); }
        catch (error) { VPA.toast(error.message, 'error'); }
      }));
    }
    document.getElementById('appointment-form').addEventListener('submit', async e => {
      e.preventDefault();
      try { await VPA.api('/api/appointments', { method:'POST', body:{ requestedDatetime:document.getElementById('requestedDatetime').value || null, durationMinutes:Number(document.getElementById('durationMinutes').value || 30) } }); VPA.toast('Consultation requested.', 'success'); e.target.reset(); await load(); }
      catch (error) { VPA.toast(error.message, 'error'); }
    });
    if (!isApplicant) {
      try {
        const status = await VPA.api('/api/appointments/integration');
        const panel = document.getElementById('meet-integration-info');
        meetConfigured = Boolean(status.configured);
        if (panel) {
          const meetMessage = status.configured
            ? 'Google Meet connected. Confirming appointments creates a unique meeting link.'
            : 'Google Meet is not configured. Staff must paste a valid Google Meet URL when confirming.';
          const emailMessage = status.emailConfigured
            ? 'Confirmation emails are enabled.'
            : 'SMTP email is not configured. Meeting links will not be emailed until the administrator configures SMTP.';
          panel.textContent = `${meetMessage} ${emailMessage}`;
        }
      } catch (error) { VPA.toast(error.message, 'error'); }
    }
    await load();
  } catch (error) { VPA.toast(error.message, 'error'); }
});
