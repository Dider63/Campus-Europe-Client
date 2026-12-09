> **Note:** For the 2026 updated version, see `docs/UPDATED_PROJECT_GUIDE.md` first; earlier material may refer to legacy role names and features.

# Authentication troubleshooting and demo account repair

## What the supplied SQL Developer screenshot shows

The four visible `USER_ACCOUNT.PASSWORD_HASH` values are text placeholders (`DEMO_HASH_REPLACE_WITH_REAL_HASH_...`), not BCrypt hashes. Spring Security is configured to compare submitted passwords against BCrypt hashes. Therefore those rows cannot authenticate with any ordinary password. The accounts also need role assignments in `USER_ROLE`; `USER_ACCOUNT` deliberately has no role column.

The project default `jdbc:oracle:thin:@localhost:1521:XE` is the SID-style URL for SQL Developer when the **SID** radio button is selected and its value is `xe`. If SQL Developer has the **Service name** radio button selected and the service is `xe`, use `jdbc:oracle:thin:@//localhost:1521/xe` instead. The application uses the schema selected by `DB_USERNAME` and confirms it at startup: the log prints the Oracle session user and counts for `USER_ACCOUNT` and `APP_ROLE`. The log never prints your password or any stored password hash. If startup fails during that check, the application is not using a schema where those two tables are accessible. A database/account lookup failure during login is now logged as a server-side error and returns HTTP 503; a genuine bad password or inactive account returns HTTP 401.

## Run the repair script once

1. Open the project folder in SQL Developer and connect using the same account configured in IntelliJ (`SYSTEM` in the supplied screenshot). Confirm the worksheet is connected to the schema that owns `USER_ACCOUNT`, `APP_ROLE`, `USER_ROLE`, `APPLICANT`, `STAFF_PROFILE`, and `COUNTRY`.
2. Open `database/diagnose_authentication.sql` and press **F5 / Run Script**. Confirm the current schema and that the four demo usernames appear. `INVALID_OR_PLACEHOLDER` confirms the hash issue.
3. Open `database/repair_demo_login_accounts.sql` and press **F5 / Run Script**. It resets the four accounts to temporary BCrypt passwords and assigns the correct `USER_ROLE` row for each. It does not recreate tables or change your DDL.
4. Run `database/diagnose_authentication.sql` again. Each account should show `BCRYPT_FORMAT_OK`, `ACTIVE`, and the expected assigned role.
5. Restart the Spring Boot app and sign in using the matching username and temporary password below.

| Username | Role | Temporary password |
|---|---|---|
| `ayesha.demo` | APPLICANT | `Ayesha@2026!` |
| `nabil.demo` | APPLICANT | `Nabil@2026!` |
| `farhan.staff` | AGENCY_STAFF | `Farhan@2026!` |
| `mim.consultant` | CONSULTANT | `Mim@2026!` |

These are development/demo credentials only. They are intentionally unique per account. Sign in and immediately change each password from **My Profile → Change password**. Do not use these credentials outside a local test database.

## Applicant profile note

The repair script creates an applicant profile for `ayesha.demo` and `nabil.demo` only if an active `Bangladesh` row exists in `COUNTRY`. If that country is absent, authentication and role assignment are still repaired, but the script prints a warning and does not invent a nationality or country ID. Add the correct country record, then create the applicant profile with the real nationality before using applicant workflows.

The script creates or activates staff profiles for `farhan.staff` and `mim.consultant`, because both roles require `STAFF_PROFILE` for staff-controlled workflows.

## If login still fails

- Check the Spring Boot startup log for `Oracle connection verified. Session user=...`. The session user should match the schema used in SQL Developer, or at least be a user with access to the same application tables.
- Compare `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in IntelliJ **Run → Edit Configurations → Environment variables** with the SQL Developer connection. In IntelliJ, values in **Run → Edit Configurations → Environment variables** override `application.properties`. If SQL Developer has SID `xe` selected, use `DB_URL=jdbc:oracle:thin:@localhost:1521:XE`; if it has Service name `xe` selected, use `DB_URL=jdbc:oracle:thin:@//localhost:1521/xe`. Use `DB_USERNAME=SYSTEM` and set `DB_PASSWORD` to the same password that successfully connects in SQL Developer. Remove stale or duplicate DB_URL/DB_USERNAME/DB_PASSWORD values. Keep the password in the environment variable `DB_PASSWORD`; it is not stored in the ZIP.
- Make sure the app is reading the same database/service and schema where you ran the repair SQL.
- Run `database/diagnose_authentication.sql` and check `password_format`, `role_link_count`, `assigned_roles`, and account status.
- If the startup log reports missing `USER_ACCOUNT` or `APP_ROLE`, correct the schema/privileges rather than rerunning the DDL over an existing database.
- If the startup check succeeds and the diagnostic shows `BCRYPT_FORMAT_OK`, the application should be able to load the account; then verify the exact temporary password and username.


## Failed fetch / application shuts down at startup

A browser message such as `Failed to fetch` means the browser could not reach the REST API. If Spring Boot shut down, first fix the Oracle startup error; login cannot work while the backend is stopped. The updated startup check prints a specific hint for common Oracle errors:

- `ORA-01017`: database username/password is wrong. Environment variables override the values visible after the colon in `application.properties`.
- `ORA-12505`: configured SID is not known by the listener. Match SQL Developer's **SID** selection.
- `ORA-12514`: configured service name is not known by the listener. Match SQL Developer's **Service name** selection.
- `ORA-12541`: listener is not accepting connections on the host/port.
- `ORA-00942`: the connected schema cannot see `USER_ACCOUNT` or `APP_ROLE`; connect as the schema owner or grant the required privileges.

Do not switch between SID and Service name speculatively. Use the radio option that actually succeeds in SQL Developer, then set the matching DB_URL in IntelliJ. The browser's `Failed to fetch` toast is now replaced with a backend/Oracle-specific hint.
