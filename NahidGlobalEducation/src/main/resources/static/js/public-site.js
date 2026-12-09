/* Public website interactions. Protected account pages retain their existing JS/API workflows. */
(() => {
  'use strict';
  const nav = document.getElementById('nge-main-navigation');
  const toggle = document.querySelector('.nge-mobile-toggle');
  if (nav && toggle) {
    const closeNav = () => {
      nav.classList.remove('is-visible');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      document.querySelectorAll('.nge-navitem.is-open').forEach(item => item.classList.remove('is-open'));
      document.querySelectorAll('.nge-menu-toggle[aria-expanded="true"]').forEach(btn => btn.setAttribute('aria-expanded', 'false'));
    };
    toggle.addEventListener('click', () => {
      const open = !nav.classList.contains('is-visible');
      if (open) {
        nav.classList.add('is-visible');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Close navigation');
      } else closeNav();
    });
    document.querySelectorAll('.nge-menu-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.nge-navitem');
        const open = !item.classList.contains('is-open');
        document.querySelectorAll('.nge-navitem.is-open').forEach(other => {
          other.classList.remove('is-open');
          other.querySelector('.nge-menu-toggle')?.setAttribute('aria-expanded','false');
        });
        item.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeNav();
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.nge-navbar')) closeNav();
    });
    window.matchMedia('(min-width:921px)').addEventListener('change', e => { if (e.matches) closeNav(); });
  }

  document.querySelectorAll('[data-current-year]').forEach(el => el.textContent = new Date().getFullYear());
  const toTop = document.querySelector('.nge-back-top');
  if (toTop) {
    const updateTop = () => toTop.classList.toggle('is-visible', window.scrollY > 520);
    window.addEventListener('scroll', updateTop, { passive:true });
    updateTop();
    toTop.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
  }

  // Client-side filtering: no external service or personally identifying data is sent.
  const search = document.querySelector('[data-filter-input]');
  const filterContainer = document.querySelector('[data-filter-container]');
  if (search && filterContainer) {
    const items = [...filterContainer.querySelectorAll('[data-filter-item]')];
    const counter = document.querySelector('[data-filter-count]');
    const empty = document.querySelector('[data-filter-empty]');
    const filter = () => {
      const term = search.value.trim().toLocaleLowerCase();
      let count = 0;
      items.forEach(item => {
        const matches = (item.dataset.search || '').includes(term);
        item.hidden = !matches;
        item.style.display = matches ? '' : 'none';
        if (matches) count++;
      });
      if (counter) counter.textContent = `${count} result${count === 1 ? '' : 's'}`;
      if (empty) empty.style.display = count ? 'none' : 'block';
    };
    search.addEventListener('input',filter);
  }

  // Course explorer returns curated local guide links rather than claiming live university availability.
  const finder = document.getElementById('nge-course-finder');
  if (finder) {
    finder.addEventListener('submit', event => {
      event.preventDefault();
      const area = finder.querySelector('[name="course"]');
      const country = finder.querySelector('[name="country"]');
      const results = document.getElementById('nge-finder-results');
      if (!results || !area || !country) return;
      results.replaceChildren();
      const heading = document.createElement('strong');
      heading.textContent = 'Explore these relevant guides:';
      heading.style.fontSize = '12px';
      results.appendChild(heading);
      const links = [];
      if (area.value) links.push({ label: `${area.selectedOptions[0].textContent} course guide`, href: `/course-${area.value}.html` });
      if (country.value) links.push({ label: `Study in ${country.selectedOptions[0].textContent}`, href: `/study-in-${country.value}.html` });
      if (!links.length) links.push({ label:'Browse all destinations',href:'/destinations.html' }, {label:'Explore popular courses',href:'/courses.html'});
      links.push({ label:'View available universities in your account',href:'/universities.html' });
      links.forEach(link => {
        const a = document.createElement('a');
        a.setAttribute('href', link.href);
        a.textContent = link.label + ' →';
        results.appendChild(a);
      });
      results.classList.add('is-visible');
    });
  }
})();
