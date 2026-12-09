document.addEventListener('DOMContentLoaded', async () => {
  const login = document.getElementById('login-form');
  const register = document.getElementById('register-form');
  try { await VPA.loadCsrf(); } catch (_) { /* Login and registration will report any connectivity issue on submit. */ }

  if (login) login.addEventListener('submit', async e => {
    e.preventDefault();
    const button = login.querySelector('button[type="submit"]'); button.disabled = true;
    try {
      const data = await VPA.api('/api/auth/login', { method: 'POST', body: {
        username: login.username.value.trim(), password: login.password.value
      }});
      VPA.toast('Welcome back.', 'success');
      window.VPA_USER = data;
      location.href = '/dashboard.html';
    } catch (error) { VPA.toast(error.message, 'error'); }
    finally { button.disabled = false; }
  });

  if (register) {
    try {
      const countries = await VPA.api('/api/countries');
      VPA.fillSelect(register.nationalityCountryId, countries, 'countryId', 'countryName', 'Choose your nationality');
    } catch (error) { VPA.toast(error.message, 'error'); }
    register.addEventListener('submit', async e => {
      e.preventDefault();
      const button = register.querySelector('button[type="submit"]'); button.disabled = true;
      try {
        await VPA.api('/api/auth/register', { method: 'POST', body: {
          fullName: register.fullName.value.trim(), username: register.username.value.trim(),
          email: register.email.value.trim(), password: register.password.value,
          phone: register.phone.value.trim(), nationalityCountryId: Number(register.nationalityCountryId.value)
        }});
        VPA.toast('Account created. Sign in to continue.', 'success');
        location.href = '/login.html';
      } catch (error) { VPA.toast(error.message, 'error'); }
      finally { button.disabled = false; }
    });
  }
});
