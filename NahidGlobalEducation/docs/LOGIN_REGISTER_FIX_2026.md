# Login / registration error diagnosis (November 2026)

## What the screenshots do and do not prove

- Registration for `azad` reaches the backend but receives HTTP 500. In the uploaded project, `AuthService.register()` expects `APP_ROLE.USER`; `AccountRepository.roleId()` threw an unchecked `IllegalStateException` if that role was missing, which the generic handler displayed as “An unexpected server error occurred.” This is a **confirmed code defect**, not proof that the role is actually missing in your live Oracle database. Other SQL errors are possible; inspect the server log for the exact exception/ORA number.
- Login for `dider` receives HTTP 401. That means the password was rejected, the account was inactive, or the account was missing a valid single role. The screenshot alone cannot determine which. Never guess or change the password of a real account automatically.

## Required setup (run against your actual Oracle database)

1. **Back up** your schema. Confirm IntelliJ environment variables `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` refer to the same Oracle schema you inspect in SQL Developer. Do not paste passwords in support chats.
2. In SQL Developer run `database/diagnose_authentication.sql` using **F5**. Note session user, all three role names, status/hash format/assigned role for `dider`, whether `azad` exists, and the Bangladesh country row.
3. Run `database/migrate_three_roles.sql` with **F5** as the schema owner, then rerun the diagnostic. It normalizes legacy `APPLICANT`/`AGENCY_STAFF` and partially migrated roles without resetting passwords. Expected roles: `USER`, `CONSULTANT`, `ADMIN`. Each account must have exactly one role.
4. Restart the **newly built** backend (old `target/` binaries can keep serving the old code). Try creating a **new** username, not `azad` if it already exists. If `azad` exists, use login or an administrator-approved password reset.
5. For `dider`, check `account_status=ACTIVE`, `password_format=BCRYPT_FORMAT_OK`, `role_link_count=1`, and whether the saved password is actually known. A hash marked `INVALID_OR_PLACEHOLDER` requires an authorized password reset; it cannot be fixed by merely changing the login form.
6. Look in the Spring Boot console for the root `ORA-` exception if registration still fails. The upgraded backend now reports an actionable 400 message for a missing USER role and logs a startup warning for invalid role configurations. SQL operation errors stay logged server-side.

## Security

Do not disable password validation, log plaintext passwords, grant everyone ADMIN, automatically reset real accounts, or expose Oracle error details to the public browser. New registrations use BCrypt and have the `USER` role only.

## Validation status

Project source was inspected and static checks were run in the packaging environment; there was no access to your running Oracle instance or IntelliJ server, so real account creation and login still require testing locally.
