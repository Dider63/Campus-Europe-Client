document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = await VPA.protect();
    document.getElementById('welcome-name').textContent = user.fullName || user.username;
    const roles = user.roles || [];
    document.getElementById('role-label').textContent = roles.map(r => r.replaceAll('_', ' ')).join(' · ');
    const panel = document.getElementById('role-overview');
    const staff = roles.some(r => ['CONSULTANT','ADMIN'].includes(r));
    if (roles.includes('ADMIN')) {
      panel.innerHTML = `<span class="eyebrow">ADMINISTRATOR WORKSPACE</span><h2>Manage the agency platform</h2><p class="muted">Maintain country and visa master data, configure rules and fees, manage staff access, and monitor live operational reports.</p><a class="button" href="/admin.html">Open administration</a>`;
    } else if (roles.includes('CONSULTANT')) {
      panel.innerHTML = `<span class="eyebrow">CONSULTANT WORKSPACE</span><h2>Guide applicants through their next steps</h2><p class="muted">Review case documents, update application progress, arrange consultations, record offline payments, and suggest universities.</p><a class="button" href="/appointments.html">Manage consultations</a> <a class="button button-ghost" href="/review.html">Review cases</a>`;
    } else {
      panel.innerHTML = `<span class="eyebrow">USER WORKSPACE</span><h2>Your visa journey, in one place</h2><p class="muted">Explore nationality-specific visa rules, prepare a draft application, upload the required documents, track progress, and manage consultation and education details.</p><a class="button" href="/catalog.html">Explore visa options</a> <a class="button button-ghost" href="/applications.html">My applications</a>`;
    }
    if (staff) {
      let report;
      try { report = await VPA.api('/api/reports/dashboard'); }
      catch (error) {
        document.getElementById('stats-grid').innerHTML = `<article class="stat-card"><span>Reporting is temporarily unavailable</span><small>${VPA.escapeHtml(error.message)}</small></article>`;
        return;
      }
      const cards = Object.entries(report).filter(([, value]) => typeof value === 'number').slice(0, 8);
      document.getElementById('stats-grid').innerHTML = cards.map(([k,v]) => `<article class="stat-card"><span>${VPA.escapeHtml(k.replace(/([A-Z])/g,' $1'))}</span><strong>${VPA.escapeHtml(v)}</strong></article>`).join('');
    } else {
      const [apps, appointments] = await Promise.all([VPA.api('/api/applications'), VPA.api('/api/appointments')]);
      const counts = [
        ['My applications', apps.length], ['Drafts', apps.filter(a => a.currentStatus === 'DRAFT').length],
        ['Submitted', apps.filter(a => a.currentStatus === 'SUBMITTED').length], ['Appointments', appointments.length]
      ];
      document.getElementById('stats-grid').innerHTML = counts.map(([k,v]) => `<article class="stat-card"><span>${k}</span><strong>${v}</strong></article>`).join('');
    }
  } catch (error) { VPA.toast(error.message, 'error'); }
});
