# Nahid Global Education — updated project guide

## What changed

* **Three actual roles:** `USER` (applicant), `CONSULTANT` (consultations, case review, payments, files, university recommendations) and `ADMIN` (all consultant actions plus master data, staff roles, reports). The `AGENCY_STAFF` role is removed and legacy `APPLICANT` is renamed to `USER`. New accounts receive only `USER`. Every account has exactly **one** role, enforced by an Oracle unique constraint.
* **Homepage:** uses the supplied international visa application photo; includes a team/administrator section with an avatar placeholder. We did not invent an administrator's real name or photo. Replace `src/main/resources/static/images/administrator-avatar.svg` and the description in `static/index.html` with verified information once supplied.
* **Auth pages:** updated spacing, added top-right **Back to home**, and adjusted sign-up/admin-created passwords to a minimum of **8** Unicode characters (BCrypt limit 72 UTF-8 bytes).
* **Catalog:** publicly accessible; no sign-out button on the visa catalog, even for signed-in visitors. Signing in is offered in the catalog nav for guests.
* **Admin:** corrected the missing rule ID fields (previously made edit drop-downs blank), updated rule editing to persist fee changes via the audit procedure, made staff+role changes one transaction, and replaced the single `Promise.all` failure with independent data loading and a visible partial-failure notice. Checklists are now rendered in a real table, role management is restricted to consultant/admin, and anonymous users cannot read admin endpoints.
* **Documents:** per-application file uploads may contain PDF, PNG, JPEG, DOC, DOCX, XLSX, PPTX or UTF-8 TXT; max 10 MB **each**. Multiple file selection works in the UI; files are stored outside web root with randomized names. The user owns access to their application files. Consultants and admins can view/download and record review statuses. Rejected files require staff notes and can be replaced when the application is SUBMITTED or UNDER_REVIEW. All requests require an authenticated session and cross-site request forgery protection.
* **Appointments:** requested local date/times are interpreted in `APP_TIME_ZONE` (default `Asia/Dhaka`); users request appointments; consultants and admins confirm, complete or cancel. On confirmation without a supplied meeting URL the app exchanges a **real Google OAuth refresh token** for an access token and calls `POST https://meet.googleapis.com/v2/spaces`; it stores the verified `meetingUri` only after successful creation. If credentials are missing or Google refuses the request, confirmation fails without a fabricated link. Staff may supply an existing valid meeting URL instead.
* **Runtime safety:** the server still uses Oracle schema tables and stored procedures for statuses, snapshots, fee history, and checklists. Database credentials are never embedded into this ZIP.

## Run and database steps

1. **Back up the existing Oracle schema and file storage**. Existing installations: compare the bundled DDL with your schema; execute `database/migrate_three_roles.sql` once from SQL Developer as the schema owner. This keeps existing users/applications and normalizes existing role assignments. It changes roles and adds a unique constraint; it is **not** an automatic startup migration. Fresh installations: run `database/original_schema.sql`, then `database/initial_admin_template.sql` with a properly generated BCrypt hash and real admin email/name, followed by country/visa data setup.
2. Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `FILE_STORAGE_DIR` according to `.env.example` and `docs/ORACLE_CONNECTION_FIX.md`. Prefer a dedicated least-privilege Oracle schema, not SYSTEM. The provided app expects Oracle triggers, views, procedures, and tables from the supplied DDL.
3. From the project root run `mvn clean test` then `mvn spring-boot:run`. Java 21 and Maven 3.9+ are required. Open `http://localhost:8082` (or your configured SERVER_PORT).
4. Test creating a user, signing in, creating a visa draft, editing applicant details, uploading required checklist files, submitting, reviewing as consultant, and updating payment records. Test administration with ADMIN. See `docs/MANUAL_TEST_CHECKLIST.md` for the previous checklist plus the test matrix below.

## Google Meet OAuth setup (mandatory for automatic meeting generation)

1. Create or select a project in Google Cloud Console, enable **Google Meet REST API**, configure OAuth consent and create a Web or Desktop OAuth client. A Google account owner authorizes `https://www.googleapis.com/auth/meetings.space.created` with offline access to receive a **refresh token**. This is OAuth user authorization, **not an API key** and not a service-account-only API.
2. Set server-side environment variables `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`. Never put them in JavaScript, commit them, or send them as web form input. Restart the backend after configuring.
3. Sign in as consultant/admin, open **Appointments**, and confirm a REQUESTED appointment. With valid OAuth, the app calls Google's API and saves the returned meeting URL. It shows a warning when integration is not configured and offers a manual meeting URL fallback. Do not expect auto-links without authorization or Internet access.
4. Google may require OAuth app verification for production users and can impose API quotas. Meet space creation does **not** automatically send calendar invitations, block scheduling conflicts, or guarantee attendee admission. Optionally implement Google Calendar invitations separately if needed.

Official Google documentation: https://developers.google.com/workspace/meet/api/reference/rest/v2/spaces/create and https://developers.google.com/workspace/meet/api/guides/authenticate-authorize

## Permission matrix

| Feature | USER | CONSULTANT | ADMIN |
|---|---|---|---|
| Browse visa rules | Yes | Yes | Yes |
| Own draft, application details, submit | Yes | No | No |
| Own uploads and corrections | Yes | No | No |
| View and download any application documents | Own only | All cases | All cases |
| Review files and update application statuses | No | Yes | Yes |
| Request consultation | Yes | No | No |
| Confirm/complete consultation | No | Yes | Yes |
| Academic records | Own | Read for cases | Read for cases |
| Manage university recommendations | Read own | Create/view | Create/view |
| Record offline payments | No | Yes | Yes |
| Manage rule/fee data and staff | No | No | Yes |
| View admin operational analytics | No | Aggregate staff summary | Full |

## Testing / limitations

**Static checks**: all frontend `.js` files have been syntax checked and HTML/SQL references inspected. Two JUnit tests were added for Google configuration failure and file signatures. **This ZIP was not executed against your Oracle instance and no live Google OAuth credentials were provided**, so end-to-end claims (database operations, actual Meet link creation, sign-in and all production workflows) cannot honestly be certified. Run the setup and full role matrix in your environment before production release.

**Security/production gaps remaining:** set `SESSION_COOKIE_SECURE=true` behind HTTPS; rotate OAuth refresh tokens, restrict DB privileges, install malware scanning on upload processing, add rate limiting/auth lockout and email verification, and make backups of both Oracle and file storage. Payment functionality is an offline recording workflow, **not** a payment gateway. Dynamic admin portraits/bios require verified assets and content. These are explicitly outside the supplied database schema and weren't fabricated.
