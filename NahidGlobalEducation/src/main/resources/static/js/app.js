(() => {
  const csrf = { header: 'X-XSRF-TOKEN', token: null };
  const roles = () => (window.VPA_USER?.roles || []);
  const hasRole = (...wanted) => wanted.some(r => roles().includes(r));
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  async function backendFetch(url, options = {}) {
    try {
      return await fetch(url, options);
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error('Cannot reach the Nahid Global Education service. The Spring Boot server may have stopped because the Oracle connection failed. Check the IntelliJ Run console and docs/ORACLE_CONNECTION_FIX.md.');
      }
      throw error;
    }
  }

  async function loadCsrf() {
    const response = await backendFetch('/api/auth/csrf', { credentials: 'same-origin' });
    if (!response.ok) throw new Error(`Cannot initialize secure session (HTTP ${response.status}). Check the Spring Boot console.`);
    const json = await response.json();
    csrf.header = json?.data?.headerName || 'X-XSRF-TOKEN';
    csrf.token = json?.data?.token || null;
  }

  async function api(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = new Headers(options.headers || {});
    let body = options.body;
    const isForm = body instanceof FormData;
    if (body && !isForm && typeof body !== 'string') {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(body);
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      if (!csrf.token) await loadCsrf();
      if (csrf.token) headers.set(csrf.header, csrf.token);
    }
    const response = await backendFetch(path, { ...options, method, headers, body, credentials: 'same-origin' });
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok) {
      let message = `Request failed (${response.status}).`;
      if (contentType.includes('application/json')) {
        const error = await response.json().catch(() => null);
        message = error?.message || error?.error || message;
      } else {
        const error = await response.text().catch(() => '');
        if (error) message = error.slice(0, 240);
      }
      if (response.status === 401 && !location.pathname.endsWith('login.html') && !location.pathname.endsWith('register.html')) {
        location.href = '/login.html';
      }
      throw new Error(message);
    }
    if (response.status === 204) return null;
    if (contentType.includes('application/json')) {
      const json = await response.json();
      if (json && json.success === false) throw new Error(json.message || 'Request failed.');
      return json?.data !== undefined ? json.data : json;
    }
    return response;
  }

  function toast(message, type = 'info') {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el);
    }
    el.textContent = message;
    el.dataset.type = type;
    el.classList.add('show');
    window.setTimeout(() => el.classList.remove('show'), 4200);
  }

  function query(name) { return new URLSearchParams(location.search).get(name); }
  function money(amount, currency) {
    const value = Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${escapeHtml(currency || '')} ${value}`.trim();
  }
  function statusPill(status) {
    const safe = escapeHtml(status || 'UNKNOWN');
    const cls = String(status || '').toLowerCase().replace(/[^a-z_]/g, '');
    return `<span class="status status-${cls}">${safe.replaceAll('_', ' ')}</span>`;
  }
  function emptyRow(cols, message = 'No records found.') { return `<tr><td colspan="${cols}" class="empty">${escapeHtml(message)}</td></tr>`; }
  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? escapeHtml(value) : date.toLocaleString();
  }
  function setText(id, value) { const el = document.getElementById(id); if (el) el.textContent = value ?? ''; }
  function fillSelect(select, rows, idKey, labelKey, firstLabel = 'Select an option') {
    if (!select) return;
    select.innerHTML = `<option value="">${escapeHtml(firstLabel)}</option>` + rows.map(r => `<option value="${escapeHtml(r[idKey])}">${escapeHtml(r[labelKey])}</option>`).join('');
  }
  async function currentUser() {
    const data = await api('/api/auth/me');
    window.VPA_USER = data;
    return data;
  }
  async function optionalUser() {
    const response = await backendFetch('/api/auth/me', { credentials: 'same-origin' });
    if (!response.ok) return null;
    const json = await response.json();
    window.VPA_USER = json?.data || null;
    return window.VPA_USER;
  }
  function nav(user) {
    const target = document.querySelector('[data-app-nav]');
    if (!target) return;
    const r = user?.roles || [];
    const links = [
      ['/dashboard.html', 'Overview', 'all'], ['/catalog.html', 'Visa options', 'all'],
      ['/applications.html', 'Applications', 'USER'], ['/appointments.html', 'Appointments', 'all'],
      ['/universities.html', 'Universities', 'all'], ['/review.html', 'Case review', 'STAFF'],
      ['/payments.html', 'Payments', 'all'], ['/admin.html', 'Admin', 'ADMIN'],
      ['/profile.html', 'Profile', 'all']
    ];
    target.setAttribute('aria-label', 'Workspace navigation');
    target.innerHTML = links.filter(([, , role]) => role === 'all' || (role === 'STAFF' ? r.some(x => ['CONSULTANT','ADMIN'].includes(x)) : r.includes(role)))
      .map(([url, label]) => `<a href="${url}" class="nav-link ${location.pathname === url ? 'active' : ''}" ${location.pathname === url ? 'aria-current="page"' : ''}>${label}</a>`).join('');
  }
  async function protect(allowedRoles = []) {
    const user = await currentUser();
    nav(user);
    if (allowedRoles.length && !allowedRoles.some(r => user.roles?.includes(r))) {
      document.body.innerHTML = '<main class="container"><section class="panel"><h1>Access restricted</h1><p>Your account does not have access to this page.</p><a class="button" href="/dashboard.html">Return to overview</a></section></main>';
      throw new Error('Access restricted.');
    }
    return user;
  }
  function logout() {
    return api('/api/auth/logout', { method: 'POST' }).then(() => { location.href = '/'; }).catch(e => toast(e.message, 'error'));
  }
  function renderTable(target, headers, rows, rowFn) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    el.innerHTML = `<thead><tr>${headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(rowFn).join('') : emptyRow(headers.length)}</tbody>`;
  }

  window.VPA = { api, loadCsrf, toast, query, money, statusPill, emptyRow, formatDate, setText,
    fillSelect, currentUser, optionalUser, nav, protect, logout, hasRole, escapeHtml, renderTable };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-logout]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); logout(); }));
  });
})();
