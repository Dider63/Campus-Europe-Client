# Login / Registration Visa-Photo Redesign

Both `login.html` and `register.html` now follow the supplied visa-photo reference. The page-specific styling is in `src/main/resources/static/css/auth-visa-template.css`.

- Uses the **user-supplied VisaVerge photo** saved locally as `src/main/resources/static/images/auth-visa-background.jpg`, with a pale-blue translucent overlay. The source photo retains its publisher watermark.
- The matching blue bordered login / registration panel, Nahid branding, header link, and mobile layout are scoped to authentication pages.
- Existing form IDs (`login-form`, `register-form`) and field names are unchanged. `js/auth.js` continues to submit to the same endpoints.
- Registration requires a password of **at least eight characters**.
- No database or Java backend changes are required for this visual update.

## Run locally

From `VisaProcessingAgency`, rebuild and start the Spring Boot application (for example, `mvn spring-boot:run` after environment setup). Open `/login.html` and `/register.html`. Clear browser cache or hard refresh if the previous CSS is still shown.

## Verification limitations

HTML / CSS / archive integrity are checked, but authentication requests must be tested with your configured Oracle database. This update does not by itself repair any pre-existing database or login errors.
