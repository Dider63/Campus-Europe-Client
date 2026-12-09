document.addEventListener('DOMContentLoaded', async () => {
  try {
    const id = VPA.query('id');
    if (!id || !/^\d+$/.test(id)) throw new Error('A valid visa rule ID is required.');
    const user = await VPA.optionalUser();
    if (user) VPA.nav(user);
    else {
      const nav = document.querySelector('[data-app-nav]');
      if (nav) nav.innerHTML = '<a class="nav-link" href="/catalog.html">Visa catalog</a><a class="nav-link" href="/login.html">Sign in</a><a class="nav-link" href="/register.html">Create account</a>';
      document.querySelectorAll('[data-logout]').forEach(el => el.hidden = true);
    }
    const rule = await VPA.api(`/api/visa-rules/${encodeURIComponent(id)}`);
    const checklist = await VPA.api(`/api/visa-rules/${encodeURIComponent(id)}/checklist`);
    document.getElementById('visa-title').textContent = `${rule.visaTypeName} · ${rule.destinationCountry}`;
    const apply = user?.roles?.includes('USER')
      ? `<a class="button" href="/applications.html?ruleId=${encodeURIComponent(id)}">Start application</a>`
      : user ? '<span class="muted">Visa applications can be created from an applicant account.</span>'
      : '<a class="button" href="/login.html">Sign in to apply</a> <a class="button button-ghost" href="/register.html">Create applicant account</a>';
    const imagePath = [rule.visaTypeImagePath, rule.countryImagePath]
      .find(v => typeof v === 'string' && /^\/media\/images\/[0-9a-f-]{36}\.(jpg|png)$/.test(v));
    document.getElementById('visa-detail-card').innerHTML = `
      ${imagePath ? `<img class="visa-detail-image" src="${VPA.escapeHtml(imagePath)}" alt="" loading="lazy">` : ''}
      <div class="card-top"><span class="eyebrow">${VPA.escapeHtml(rule.applicantNationality)}</span><span class="fee">${VPA.money(rule.serviceFee, rule.currencyCode)}</span></div>
      <h2>${VPA.escapeHtml(rule.visaTypeName)}</h2><p>${VPA.escapeHtml(rule.visaDescription || 'No additional visa type description was supplied.')}</p>
      <div class="summary-grid"><div><span>Destination</span><strong>${VPA.escapeHtml(rule.destinationCountry)}</strong></div><div><span>Applicant nationality</span><strong>${VPA.escapeHtml(rule.applicantNationality)}</strong></div><div><span>Processing estimate</span><strong>${VPA.escapeHtml(rule.processingTime || 'Not specified')}</strong></div><div><span>Last updated</span><strong>${VPA.formatDate(rule.lastUpdated)}</strong></div></div><div class="detail-actions">${apply}</div>`;
    document.getElementById('visa-checklist').innerHTML = checklist.length ? checklist.map(c => `<div class="check-row"><span>${VPA.escapeHtml(c.itemName)} ${c.isRequired === 'Y' ? '<b class="required">Required</b>' : '<b class="optional">Optional</b>'}</span><small>${VPA.escapeHtml(c.instructions || c.itemDescription || '')}</small></div>`).join('') : '<p class="muted">No checklist items are configured for this rule.</p>';
  } catch (error) { VPA.toast(error.message, 'error'); }
});
