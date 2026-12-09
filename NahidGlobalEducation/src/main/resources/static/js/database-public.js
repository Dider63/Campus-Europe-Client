/* The public home and country directory render ONLY records returned by public database APIs.
   Never add mock countries, visa types, course lists or fallback business data here. */
(() => {
  'use strict';
  const page = document.body.dataset.dbPage;
  if (!['home', 'countries'].includes(page)) return;

  const $ = id => document.getElementById(id);
  const state = { countries: null, types: null, rules: null, catalogQuery: '' };
  const validRows = value => Array.isArray(value) ? value : [];

  async function readApi(path) {
    const response = await fetch(path, { headers: { Accept: 'application/json' }, credentials: 'same-origin', cache: 'no-store' });
    if (!response.ok) throw new Error(`Unable to load database records (HTTP ${response.status}).`);
    const payload = await response.json();
    if (payload?.success === false || !Array.isArray(payload?.data)) {
      throw new Error(payload?.message || 'The server returned an invalid catalog response.');
    }
    return payload.data;
  }

  function el(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined && content !== null) element.textContent = String(content);
    return element;
  }
  function replaceWithMessage(target, message, error = false) {
    if (!target) return;
    target.replaceChildren(el('p', error ? 'nge-db-error' : 'nge-db-empty', message));
  }
  function text(id, value) { if ($(id)) $(id).textContent = value; }
  function liveCountryRows() { return validRows(state.countries).filter(r => r && r.isActive === 'Y' && r.countryId != null && r.countryName); }
  function liveVisaTypes() { return validRows(state.types).filter(r => r && r.isActive === 'Y' && r.visaTypeId != null && r.typeName); }
  function matchingRules() { return validRows(state.rules).filter(r => r && r.visaRuleId != null && r.destinationCountryId != null && r.visaTypeName); }
  function money(amount, code) {
    if (amount == null || amount === '') return 'Fee not specified';
    const num = Number(amount);
    if (!Number.isFinite(num)) return 'Fee not specified';
    const formatted = new Intl.NumberFormat('en-BD', { minimumFractionDigits:2, maximumFractionDigits:2 }).format(num);
    return `${code || ''} ${formatted}`.trim();
  }
  // Images are displayed ONLY when their references came from database API records.
  const dbImage = path => typeof path === 'string' && /^\/media\/images\/[0-9a-f-]{36}\.(jpg|png)$/.test(path) ? path : '';
  // Compact, fully clickable hero promotions. Never invent event dates, locations or
  // offers: the visa names, destination, price and image are supplied by the API.
  function makePromoCard(row) {
    const link = el('a', 'nge-db-promo-card');
    link.href = `/visa-details.html?id=${encodeURIComponent(row.visaRuleId)}`;
    link.setAttribute('aria-label', `View details: ${row.visaTypeName} for ${row.destinationCountry || 'this destination'}`);
    const imagePath = dbImage(row.visaTypeImagePath) || dbImage(row.countryImagePath);
    if (imagePath) {
      const image = el('img', 'nge-db-promo-image');
      image.src = imagePath;
      image.alt = '';
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove(), { once: true });
      link.appendChild(image);
    }
    const inner = el('span', 'nge-db-promo-content');
    inner.appendChild(el('span', 'nge-db-promo-eyebrow', row.destinationCountry || 'VISA OPTION'));
    inner.appendChild(el('strong', 'nge-db-promo-title', row.visaTypeName));
    inner.appendChild(el('span', 'nge-db-promo-cta', 'View visa details ↗'));
    link.appendChild(inner);
    return link;
  }
  function makePromoNavigation(href, eyebrow, title, cta) {
    const link = el('a', 'nge-db-promo-card nge-db-promo-link');
    link.href = href;
    const inner = el('span', 'nge-db-promo-content');
    inner.appendChild(el('span', 'nge-db-promo-eyebrow', eyebrow));
    inner.appendChild(el('strong', 'nge-db-promo-title', title));
    inner.appendChild(el('span', 'nge-db-promo-cta', cta));
    link.appendChild(inner);
    return link;
  }
  function renderHeroPromos() {
    const target = $('nge-hero-promos');
    if (!target) return;
    const rules = matchingRules();
    const chosen = [];
    if (rules.length) {
      chosen.push(rules[0]);
      // Prefer a different destination or visa type for a useful second card.
      const another = rules.find(r => r.visaTypeId !== rules[0].visaTypeId &&
        r.destinationCountryId !== rules[0].destinationCountryId) || rules.find(r => r.visaRuleId !== rules[0].visaRuleId);
      if (another) chosen.push(another);
    }
    const fragment = document.createDocumentFragment();
    chosen.forEach(r => fragment.appendChild(makePromoCard(r)));
    if (chosen.length < 2) fragment.appendChild(makePromoNavigation('/destinations.html', 'COUNTRY DIRECTORY', 'Browse countries', 'Explore countries ↗'));
    if (chosen.length === 0) fragment.appendChild(makePromoNavigation('/catalog.html', 'VISA CATALOG', 'Available visa rules', 'View visa options ↗'));
    target.replaceChildren(fragment);
  }
  function countryCard(row, catalogAvailable) {
    const ruleCount = catalogAvailable ? matchingRules().filter(r => String(r.destinationCountryId) === String(row.countryId)).length : null;
    const card = el('article', 'nge-db-country-card');
    const imagePath = dbImage(row.imagePath);
    if (imagePath) {
      const image = el('img', 'nge-db-country-image');
      image.src = imagePath;
      image.alt = '';
      image.loading = 'lazy';
      image.addEventListener('error', () => image.replaceWith(el('div', 'nge-db-generic-map')), { once: true });
      card.appendChild(image);
    } else {
      card.appendChild(el('div', 'nge-db-generic-map'));
    }
    const content = el('div', 'nge-db-country-content');
    content.appendChild(el('span', 'nge-db-country-kicker', 'ACTIVE COUNTRY'));
    content.appendChild(el('h3', '', row.countryName));
    if (row.destinationCode != null && String(row.destinationCode).trim()) {
      content.appendChild(el('p', 'nge-db-country-code', `Database code: ${row.destinationCode}`));
    }
    if (ruleCount != null) {
      content.appendChild(el('p', 'nge-db-country-rules', `${ruleCount} active visa rule${ruleCount === 1 ? '' : 's'}`));
      if (ruleCount > 0) {
        const link = el('a', 'nge-db-country-link', 'View visa options →');
        link.href = `/catalog.html?destinationCountryId=${encodeURIComponent(row.countryId)}`;
        link.setAttribute('aria-label', `View visa options for ${row.countryName}`);
        content.appendChild(link);
      }
    }
    card.appendChild(content);
    return card;
  }
  function renderViewAll(target, targetId, href, label) {
    target.parentElement?.querySelectorAll(`[data-view-all-for="${targetId}"]`).forEach(node => node.remove());
    const wrap = el('div', 'nge-db-view-all');
    wrap.dataset.viewAllFor = targetId;
    const link = el('a', 'nge-db-view-all-button', label);
    link.href = href;
    link.appendChild(el('span', '', '→'));
    wrap.appendChild(link);
    target.insertAdjacentElement('afterend', wrap);
  }
  function renderCountries(targetId, rows, catalogAvailable) {
    const target = $(targetId);
    if (!target) return;
    target.parentElement?.querySelectorAll(`[data-view-all-for="${targetId}"]`).forEach(node => node.remove());
    if (!rows.length) return replaceWithMessage(target, 'No active countries are currently recorded in the database.');
    const isHomepage = page === 'home' && targetId === 'nge-home-countries';
    const visibleRows = isHomepage ? rows.slice(0, 4) : rows;
    const cards = document.createDocumentFragment();
    visibleRows.forEach(row => cards.appendChild(countryCard(row, catalogAvailable)));
    target.replaceChildren(cards);
    if (isHomepage) renderViewAll(target, targetId, '/destinations.html', 'View all countries');
  }
  function createVisaCard(row) {
    const card = el('article', 'nge-db-visa-card');
    // Visa type image has priority; fallback to the selected destination's database image.
    const imagePath = dbImage(row.visaTypeImagePath) || dbImage(row.countryImagePath);
    const media = el('div', 'nge-db-visa-media');
    media.setAttribute('aria-hidden', 'true');
    if (imagePath) {
      const image = el('img', 'nge-db-visa-image');
      image.src = imagePath;
      image.alt = '';
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove(), { once: true });
      media.appendChild(image);
    }
    card.appendChild(media);

    const top = el('div', 'nge-db-visa-top');
    top.appendChild(el('span', 'nge-db-visa-destination', row.destinationCountry || ''));
    top.appendChild(el('span', 'nge-db-visa-fee', money(row.serviceFee, row.currencyCode)));
    card.appendChild(top);
    card.appendChild(el('h3', '', row.visaTypeName));
    const nationality = el('p', 'nge-db-visa-nationality');
    nationality.appendChild(document.createTextNode('Applicant nationality: '));
    nationality.appendChild(el('strong', '', row.applicantNationality || 'Not specified'));
    card.appendChild(nationality);
    const meta = el('div', 'nge-db-visa-meta');
    meta.appendChild(el('span', '', row.processingTime ? `◷ ${row.processingTime}` : 'Processing time not specified'));
    meta.appendChild(el('span', '', `Rule #${row.visaRuleId}`));
    card.appendChild(meta);
    const link = el('a', 'nge-db-card-button', 'View visa details');
    link.href = `/visa-details.html?id=${encodeURIComponent(row.visaRuleId)}`;
    link.setAttribute('aria-label', `View details: ${row.visaTypeName} for ${row.destinationCountry || 'this destination'}`);
    card.appendChild(link);
    return card;
  }
  function renderRules(rows, filtersActive = false) {
    const target = $('nge-home-visa-rules');
    if (!target) return;
    target.parentElement?.querySelectorAll('[data-view-all-for="nge-home-visa-rules"]').forEach(node => node.remove());
    text('nge-results-label', `${rows.length} matching visa rule${rows.length === 1 ? '' : 's'}${filtersActive ? ' for your selection' : ' in your database'}`);
    if (!rows.length) return replaceWithMessage(target, 'No active visa rules match these criteria. Update the filters or ask an administrator to add an active rule.');
    const visibleRows = rows.slice(0, 4);
    const cards = document.createDocumentFragment();
    visibleRows.forEach(row => cards.appendChild(createVisaCard(row)));
    target.replaceChildren(cards);
    if (rows.length > 0) renderViewAll(target, 'nge-home-visa-rules',
      `/catalog.html${state.catalogQuery ? `?${state.catalogQuery}` : ''}`, 'View all visa options');
  }
  function populateSelect(id, rows, key, label, prompt, failed = false) {
    const select = $(id);
    if (!select) return;
    select.replaceChildren(new Option(failed ? 'Unable to load records' : prompt, ''));
    rows.forEach(row => select.appendChild(new Option(String(row[label]), String(row[key]))));
    select.disabled = failed;
  }
  function setupFinder() {
    populateSelect('nge-filter-type', liveVisaTypes(), 'visaTypeId', 'typeName', 'All active visa types', state.types === null);
    populateSelect('nge-filter-destination', liveCountryRows(), 'countryId', 'countryName', 'All active countries', state.countries === null);
    populateSelect('nge-filter-nationality', liveCountryRows(), 'countryId', 'countryName', 'All active nationalities', state.countries === null);
    const button = document.querySelector('.nge-db-submit');
    if (button) button.disabled = state.types === null || state.countries === null || state.rules === null;
    const form = $('nge-db-finder');
    if (!form) return;
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (button.disabled) return;
      const params = new URLSearchParams();
      for (const name of ['visaTypeId', 'destinationCountryId', 'nationalityCountryId']) {
        const value = form.elements.namedItem(name)?.value;
        if (value) params.set(name, value);
      }
      state.catalogQuery = params.toString();
      button.disabled = true;
      text('nge-finder-status', 'Checking current active visa rules…');
      try {
        const rows = await readApi(`/api/visa-catalog?${params.toString()}`);
        renderRules(rows, params.size > 0);
        text('nge-finder-status', 'Results updated from the database.');
        $('nge-visa-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (error) {
        text('nge-finder-status', error.message);
        replaceWithMessage($('nge-home-visa-rules'), error.message, true);
        text('nge-results-label', 'Database request failed');
      } finally { button.disabled = false; }
    });
  }
  function setupDirectory(catalogAvailable) {
    const search = $('nge-country-search');
    function update() {
      const term = (search?.value || '').trim().toLocaleLowerCase();
      const rows = liveCountryRows().filter(r =>
        String(r.countryName).toLocaleLowerCase().includes(term) || String(r.destinationCode ?? '').toLocaleLowerCase().includes(term));
      renderCountries('nge-directory-countries', rows, catalogAvailable);
      if (state.countries != null && !rows.length && liveCountryRows().length) {
        replaceWithMessage($('nge-directory-countries'), 'No countries in the database match your search.');
      }
      text('nge-directory-count', `${rows.length} active countr${rows.length === 1 ? 'y' : 'ies'} shown`);
    }
    if (search) search.addEventListener('input', update);
    if (state.countries !== null) update();
  }
  async function init() {
    // Independent requests allow partial visibility without inventing any data when one fails.
    const [countryResult, typeResult, ruleResult] = await Promise.allSettled([
      readApi('/api/countries'),
      page === 'home' ? readApi('/api/visa-types') : Promise.resolve([]),
      readApi('/api/visa-catalog')
    ]);
    if (countryResult.status === 'fulfilled') state.countries = countryResult.value;
    if (typeResult.status === 'fulfilled') state.types = typeResult.value;
    if (ruleResult.status === 'fulfilled') state.rules = ruleResult.value;

    if (page === 'home') {
      text('nge-country-count', state.countries === null ? '—' : liveCountryRows().length);
      text('nge-type-count', state.types === null ? '—' : liveVisaTypes().length);
      text('nge-rule-count', state.rules === null ? '—' : matchingRules().length);
      if (state.countries === null) replaceWithMessage($('nge-home-countries'), 'Countries could not be loaded from the database. Check your server connection.', true);
      else renderCountries('nge-home-countries', liveCountryRows(), state.rules !== null);
      renderHeroPromos();
      if (state.rules === null) {
        replaceWithMessage($('nge-home-visa-rules'), 'Visa rules could not be loaded from the database. Check your server connection.', true);
        text('nge-results-label', 'Unable to load visa rules');
      } else renderRules(matchingRules());
      setupFinder();
      if (state.countries === null || state.types === null || state.rules === null) {
        text('nge-finder-status', 'Some catalog data is unavailable. Verify that the Spring Boot application is connected to Oracle.');
      }
    } else {
      if (state.countries === null) {
        replaceWithMessage($('nge-directory-countries'), 'Countries could not be loaded from the database. Check your server connection.', true);
        text('nge-directory-count', 'Unable to load countries');
      } else setupDirectory(state.rules !== null);
    }
  }
  init().catch(error => {
    console.error('Database public page error:', error);
    for (const id of ['nge-home-countries','nge-home-visa-rules','nge-directory-countries']) {
      replaceWithMessage($(id), 'The database catalog is currently unavailable.', true);
    }
  });
})();
