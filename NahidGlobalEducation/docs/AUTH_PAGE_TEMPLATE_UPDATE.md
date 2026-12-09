# Login and registration template update

Updated `src/main/resources/static/login.html`, `register.html`, and `css/style.css` to use the user-provided light-blue/blue login template. Both pages have a brand/header, top-right Back to home link, left-side message, right-side blue account panel, and responsive mobile layout.

The existing `login-form` / `register-form` IDs, `name` attributes, authentication JavaScript, API endpoints, CSRF handling, and 8-character minimum registration password requirement were retained. Account creation remains a USER account.

This update is a visual redesign only and does not modify the database, backend authentication logic, or credentials. Rebuild/restart Spring Boot to pick up the files; force-refresh the browser if cached CSS remains visible. Run manual functional tests against a configured Oracle database to verify login and registration.
