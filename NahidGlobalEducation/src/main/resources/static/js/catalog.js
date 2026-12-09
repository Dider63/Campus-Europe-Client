document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = await VPA.optionalUser();
    if (user) VPA.nav(user);
    else {
      const nav = document.querySelector('[data-app-nav]');
      if (nav) nav.innerHTML = '<a class="nav-link" href="/login.html">Sign in</a><a class="nav-link" href="/register.html">Create account</a>';
      document.querySelectorAll('[data-logout]').forEach(el => el.hidden = true);
    }
    const [countries, types] = await Promise.all([VPA.api('/api/countries'), VPA.api('/api/visa-types')]);
    VPA.fillSelect(document.getElementById('destination'), countries, 'countryId', 'countryName', 'All destinations');
    VPA.fillSelect(document.getElementById('nationality'), countries, 'countryId', 'countryName', 'All nationalities');
    VPA.fillSelect(document.getElementById('visa-type'), types, 'visaTypeId', 'typeName', 'All visa types');
    // Preserve a database country filter when following a live country card from the public pages.
    const initialFilters = new URLSearchParams(location.search);
    for (const [queryKey, elementId] of [['destinationCountryId','destination'], ['nationalityCountryId','nationality'], ['visaTypeId','visa-type']]) {
      const selected = initialFilters.get(queryKey);
      const select = document.getElementById(elementId);
      if (selected && [...select.options].some(option => option.value === selected)) select.value = selected;
    }
    const cardImage = r => {
      const path = [r.visaTypeImagePath, r.countryImagePath]
        .find(v => typeof v === 'string' && /^\/media\/images\/[0-9a-f-]{36}\.(jpg|png)$/.test(v));
      return `<div class="visa-catalog-media" aria-hidden="true">${path ? `<img class="visa-catalog-image" src="${VPA.escapeHtml(path)}" alt="" loading="lazy">` : ''}</div>`;
    };
    const grid = document.getElementById('catalog-grid');
    // Image errors do not bubble; capture them and reveal the navy design below.
    grid.addEventListener('error', event => {
      if (event.target.matches?.('.visa-catalog-image')) event.target.remove();
    }, true);
    async function load() {
      const p = new URLSearchParams();
      if (document.getElementById('destination').value) p.set('destinationCountryId', document.getElementById('destination').value);
      if (document.getElementById('nationality').value) p.set('nationalityCountryId', document.getElementById('nationality').value);
      if (document.getElementById('visa-type').value) p.set('visaTypeId', document.getElementById('visa-type').value);
      const rows = await VPA.api('/api/visa-catalog?' + p.toString());
      document.getElementById('catalog-grid').innerHTML = rows.length ? rows.map(r => `
        <article class="visa-card">
          ${cardImage(r)}
          <div class="card-top"><span class="eyebrow">${VPA.escapeHtml(r.destinationCountry)}</span><span class="fee">${VPA.money(r.serviceFee,r.currencyCode)}</span></div>
          <h3>${VPA.escapeHtml(r.visaTypeName)}</h3>
          <p>For applicants with nationality: <strong>${VPA.escapeHtml(r.applicantNationality)}</strong></p>
          <div class="meta-row"><span>◷ ${VPA.escapeHtml(r.processingTime || 'Not specified')}</span><span>Rule #${VPA.escapeHtml(r.visaRuleId)}</span></div>
          <a class="button button-small" aria-label="View details: ${VPA.escapeHtml(r.visaTypeName)} for ${VPA.escapeHtml(r.destinationCountry)}" href="/visa-details.html?id=${encodeURIComponent(r.visaRuleId)}">View visa details</a>
        </article>`).join('') : '<div class="panel empty-state">No active visa rules match these filters.</div>';
    }
    document.getElementById('filters').addEventListener('submit', e => { e.preventDefault(); load().catch(err => VPA.toast(err.message, 'error')); });
    document.getElementById('clear-filters').addEventListener('click', () => { document.getElementById('filters').reset(); load().catch(err => VPA.toast(err.message, 'error')); });
    await load();
  } catch (error) { VPA.toast(error.message, 'error'); }
});
