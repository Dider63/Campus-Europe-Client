> **NEW: Public appointment booking (December 2026)** — The homepage now accepts appointment requests without an account. Existing Oracle databases must run `database/2026_12_public_appointments.sql` once. Set SMTP environment variables for email confirmation after staff approval. See `docs/PUBLIC_APPOINTMENTS_BN.md`.

> **NEW: Country + Visa Type card images** — Run `database/2026_11_add_card_images.sql` ONCE before starting the updated application. See `docs/CARD_IMAGES_BN.md` for image upload, storage and Oracle setup.

> **New database-connected public homepage:** `/` and `/destinations.html` show only countries, visa types and visa rules returned by your Oracle-backed APIs. No static course, destination or fee lists are embedded on these pages. See [docs/DATABASE_DRIVEN_HOMEPAGE.md](docs/DATABASE_DRIVEN_HOMEPAGE.md). Other legacy marketing pages remain unchanged.

# New: Multi-page Nahid Global Education public website

This project now includes a redesigned public frontend with **51 public HTML pages** covering the homepage, destination guides, services, scholarships, course guides, original study-abroad articles, team, events and contact information. The frontend uses **Nahid blue, teal and gold** with original locally stored SVG destination artwork. Responsive dropdown/mobile navigation, guide filtering and a local course/destination explorer are included.

**Start with [docs/PUBLIC_WEBSITE_GUIDE.md](docs/PUBLIC_WEBSITE_GUIDE.md)** for page inventory, build instructions, brand/content customization, limitations and deployment checks. The existing Spring Boot/Oracle backend and protected application pages are preserved. Run `python scripts/verify_static.py` for static asset/link checks; a live Oracle environment is required to exercise application APIs.

---

# Read this first: Brainfy v14-style refactor

**বাংলা step-by-step guide:** [README_FIRST_BN.md](README_FIRST_BN.md)

The **project has been reorganized** under `com.nahidglobal`, with
`NahidGlobalApplication`, named request DTOs, and the same layered
controller → service → repository workflow as Brainfy v14.
Read [docs/STRUCTURE_REORGANIZATION.md](docs/STRUCTURE_REORGANIZATION.md)
for the new project tree and compatibility notes. **The database remains
Oracle + Spring JDBC (not JPA)** to preserve existing behavior.

Run at `http://localhost:8082/` by default (override `SERVER_PORT`).

---

# Updated edition — November 2026

**Start here:** [docs/UPDATED_PROJECT_GUIDE.md](docs/UPDATED_PROJECT_GUIDE.md) for the three-role migration, Google Meet OAuth setup, new uploads, recent fixes, test matrix, and external prerequisites. For a **fresh** Oracle schema use `database/original_schema.sql`; for a database already created from the uploaded four-role DDL, run `database/migrate_three_roles.sql` **once after backing up the schema**.

**Credentials and Oracle access are not included in this archive.** The Google Meet API creates real links only after a Google account grants the OAuth `meetings.space.created` scope and the environment variables are configured. Manual meeting URLs remain possible for staff via the confirmation API.

---

# Nahid Global Education — Visa & Education Management System

A single-application Java/Spring Boot system for Nahid Global Education visa and education consultancy operations. The frontend uses the Nahid Global Education logo and refreshed responsive brand system; the Oracle-backed application and API workflows are retained. The backend uses Spring JDBC and the supplied Oracle schema; the frontend is static HTML, CSS, and vanilla JavaScript served from Spring Boot's `static` resources.

## Technology choices

- Java 21
- Spring Boot 3.5.16
- Spring Security with session authentication, BCrypt, and CSRF protection
- Spring JDBC / `JdbcTemplate` (no ORM)
- Oracle JDBC `ojdbc11` 23.26.4.0.0
- Maven
- HTML5, CSS3, and vanilla JavaScript (`fetch()`)

No React, Node.js runtime, template engine, JPA/Hibernate, Lombok, Bootstrap, Tailwind, JWT, database migration tool, Docker, or second database is used by the application.

## What is included

- Applicant registration, login/logout, profile, nationality-aware catalog, draft application creation/editing/submission, document upload/download, status tracking, payment history/invoice printing, consultation requests, academic records, and recommendation viewing.
- Agency staff and consultant case search, document review, application status updates, manual payment recording/updating, appointment confirmation/cancellation, and staff-assisted university recommendations.
- Administrator country, visa type, visa rule, fee, checklist, staff/role, university, and dashboard report management.
- REST controllers, service layer, JDBC repository layer, Spring Security configuration, exception handling, responsive pages, and browser-side validation/feedback.
- The Oracle schema definition in `database/original_schema.sql` (based on the supplied DDL and extended for public guest appointments), additive SQL migrations, a database object map, API reference, setup guidance, bootstrap-admin template, and manual test checklist.

## Java package structure

The Java source follows the Brainfy-style `com.nahidglobal` layout:

```text
src/main/java/com/nahidglobal/
    NahidGlobalApplication.java
    config/
    controller/
    dto/
    entity/
    exception/
    repository/
    security/
    service/
```

The JDBC persistence classes are named `*Repository` and use Spring JDBC directly. `entity/UserAccount.java` is a plain Java record projection of the existing `USER_ACCOUNT` table; it is not a JPA entity. Request parsing helpers are kept with DTO utilities, and the authenticated-user context helper is under `security`.

## Prerequisites

1. JDK 21.
2. Apache Maven 3.9.x (or another Maven 3.x release compatible with the Spring Boot parent).
3. An Oracle database/service where the supplied `database/original_schema.sql` has already been run by a schema owner with permission to create tables, sequences, triggers, views, procedures, and indexes.
4. A schema user with the required DML and execute privileges. Run the application as the schema owner during initial development if you do not use a separate least-privilege application account.

The project does not create an Oracle database. It connects to your existing Oracle schema.

## Database setup

1. Open `database/original_schema.sql` in Oracle SQL Developer or an equivalent Oracle SQL tool.
2. Run it as a script (for SQL Developer, use **Run Script / F5**, not only the single-statement runner). The script contains SQL*Plus commands, PL/SQL blocks, procedures, triggers, and views.
3. Inspect the script output and confirm the views and procedures/triggers are valid and that the three active application roles (`USER`, `CONSULTANT`, `ADMIN`) exist in `APP_ROLE`.
4. Do not rerun the DDL over a populated schema. It is a schema-creation script and is not a migration script.

The implementation deliberately uses the existing table/column names and calls the existing `CREATE_VISA_APPLICATION`, `SUBMIT_VISA_APPLICATION`, `SET_VISA_APP_STATUS`, and `UPDATE_VISA_RULE_FEE` procedures. Trigger-generated IDs are read using the corresponding sequence's `CURRVAL` on the same Spring-managed transaction connection; Java does not call `NEXTVAL` before an insert.

## Configure Oracle connection

Your SQL Developer connection screenshot uses Oracle **SID** `XE`, host `localhost`, and port `1521`. When the **SID** radio button is selected and the SID is `xe`, use the SID-style JDBC URL below. If the **Service name** radio button is selected and the service is `xe`, use the service-name URL shown after it:

```text
jdbc:oracle:thin:@localhost:1521:xe
```

Service-name alternative (only when SQL Developer uses Service name `xe`):

```text
jdbc:oracle:thin:@//localhost:1521/xe
```

Quick Windows launch (recommended): from the project root, run `powershell -ExecutionPolicy Bypass -File .\run-local.ps1`. It prompts for the Oracle password without echoing it. Choose `SID` for the SID radio button shown selected in the supplied SQL Developer screenshot; choose `ServiceName` only if the Service name radio button is selected and that connection tests successfully. Example for a non-default service name: `powershell -ExecutionPolicy Bypass -File .\run-local.ps1 -ConnectionMode ServiceName -ConnectName XEPDB1`.

Before starting the app, you can run `database/test_oracle_connection.sql` in SQL Developer to verify that the same schema exposes `USER_ACCOUNT` and `APP_ROLE`.

PowerShell (run these commands in the same terminal that starts Maven):

```powershell
$env:DB_URL = 'jdbc:oracle:thin:@localhost:1521:xe'
$env:DB_USERNAME = 'SYSTEM'
$env:DB_PASSWORD = 'your Oracle SYSTEM password'
$env:SERVER_PORT = '8082'
$env:FILE_STORAGE_DIR = '.\data\uploads'
$env:SESSION_COOKIE_SECURE = 'false'
mvn spring-boot:run
```

Set `DB_PASSWORD` locally to the password for your Oracle account. The password is deliberately not stored in this ZIP or in `application.properties`. IntelliJ Run Configuration environment variables override the fallback values in `application.properties`; remove stale DB_URL / DB_USERNAME / DB_PASSWORD entries and set them to the values that work in SQL Developer. In IntelliJ IDEA, open **Run > Edit Configurations**, choose the Spring Boot run configuration, and add the same variables under **Environment variables**. Set the project SDK and Maven runner JDK to **Java 21**.

All other settings are in `src/main/resources/application.properties`. The URL is configurable through `DB_URL` if your local Oracle installation uses a different SID, service name, host, or port. Never commit real database credentials. Set `SESSION_COOKIE_SECURE=true` when running behind HTTPS.

The upload directory is local server storage and is not placed under `static/`; users can download files only through the authorized API endpoint.

## Repair the demo login accounts

The four usernames visible in the supplied SQL Developer screenshot were stored with placeholder strings in `PASSWORD_HASH`; placeholders are not valid BCrypt hashes. Run `database/diagnose_authentication.sql` followed by `database/repair_demo_login_accounts.sql` (F5 / Run Script) in the same Oracle schema used by the application. The repair script sets valid BCrypt hashes, activates the accounts, ensures their `USER_ROLE` mappings, and creates missing staff profiles. It creates missing applicant profiles only when an active Bangladesh country row exists. The temporary demo credentials and the full troubleshooting procedure are documented in `docs/AUTHENTICATION_TROUBLESHOOTING.md`. Change each password immediately after sign-in using **My Profile → Change password**.

At application startup, `OracleDatabaseStartupCheck` queries `USER`, `USER_ACCOUNT`, and `APP_ROLE`. A successful log entry confirms which Oracle session user the application actually connected as; an inaccessible or wrong schema now causes a clear startup failure rather than a later, confusing login failure. Authentication distinguishes database/account lookup failures (HTTP 503 with a server log entry) from wrong credentials or inactive accounts (HTTP 401).

## Create the first administrator

Public registration always creates an `APPLICANT`; it cannot create privileged roles. To create the first administrator:

1. Build the project once so the BCrypt helper is compiled:

   ```bash
   mvn -DskipTests package
   ```

2. Build a runtime dependency classpath and generate a BCrypt hash for a strong initial password:

   ```bash
   mvn -q dependency:build-classpath -Dmdep.outputFile=target/classpath.txt
   java -cp "target/classes:$(cat target/classpath.txt)" com.nahidglobal.security.PasswordHashTool 'Use-A-Strong-Unique-Password'
   ```

   On Windows PowerShell, use:

   ```powershell
   mvn -q dependency:build-classpath "-Dmdep.outputFile=target/classpath.txt"
   $cp = "target/classes;" + (Get-Content target/classpath.txt)
   java -cp $cp com.nahidglobal.security.PasswordHashTool 'Use-A-Strong-Unique-Password'
   ```

3. Copy the resulting `$2a$...` BCrypt string into `database/initial_admin_template.sql` in place of `REPLACE_WITH_BCRYPT_HASH`, then run that SQL once against the application schema.
4. Sign in at `/login.html`. After sign-in, administrators can create agency staff, consultants, and additional administrators from `/admin.html`.

The bootstrap SQL inserts the account, its staff profile, and the `ADMIN` role in one PL/SQL block. The role comes from the supplied DDL seed rows.

## Build and run

From the project root:

```bash
mvn clean test
mvn package
java -jar target/nahid-global-education-1.0.0.jar
```

Open `http://localhost:8082/`. Port 8082 is the default to avoid conflicts with another application already listening on port 8080. The port can be changed with the `SERVER_PORT` environment variable. In IntelliJ IDEA, set `SERVER_PORT=8082` in the Run Configuration environment variables (or remove an old `SERVER_PORT=8080` entry).

The Maven build downloads the declared dependencies from Maven Central. The project does not include a copy of Maven or Oracle database binaries.

## Page guide

- `/` — public home page, first four country/visa previews, floating WhatsApp, and no-login appointment request form
- `/catalog.html` — public, database-backed visa catalogue
- `/visa-details.html?id={visaRuleId}` — public visa-rule details and checklist
- `/login.html` and `/register.html` — authentication
- `/dashboard.html` — role-specific workspace overview
- `/applications.html`, `/application.html`, `/documents.html` — applicant case workflow and staff document links
- `/appointments.html` — existing authenticated applicant requests and staff appointment management (preserved); public visitors can request appointments from the homepage
- `/payments.html` — applicant payment/invoice view and staff payment entry/update
- `/universities.html` — academic records, university directory, and staff-assisted recommendations
- `/review.html` — agency staff/consultant case search and status management
- `/admin.html` — administrator master data, team access, fee, checklist, and reporting tools
- `/profile.html` — profile management

All application data is loaded from Oracle through REST APIs. No hardcoded example applicants, applications, fees, or universities are used as database substitutes.

## Role and authorization model

The role names are loaded by joining `USER_ROLE` to `APP_ROLE`. The `USER_ACCOUNT` table has no role column. Public registration assigns only `APPLICANT`; only an authenticated administrator can create a staff profile or assign `AGENCY_STAFF`, `CONSULTANT`, and `ADMIN` roles.

Applicants can read and change only their own applications, documents, payment records, appointments, and academic records. Staff roles can access the cross-applicant case queue because the supplied DDL has no assignment/ownership table for application-to-staff allocation. Administrator endpoints are restricted to `ADMIN` at the URL security layer and checked again in the service layer where relevant.

## Payment and appointment behavior

Payments are manual/offline records only. The application does not connect to a payment gateway, process card data, or claim that a gateway payment occurred. Staff can create and update the records in `PAYMENT_RECORD`; invoice details are rendered as printable HTML in the browser.

Appointments store the requested and confirmed times, duration, status, contact details for public guests, and an optional meeting link supplied by staff. Existing signed-in applicants continue to use the original appointment workflow. Public homepage bookings require no account; staff confirmation sends the Google Meet link to the supplied email when SMTP is configured. Real Google Meet links still require the agency's Google OAuth setup or a verified link supplied by staff.

## File uploads

Applicants may attach PDF, PNG, JPG, or JPEG files up to 10 MB. The service checks extension, content type, file signature, size, application ownership, and application workflow status. Draft applications accept checklist and general documents. After submission, an applicant may upload a replacement only for the latest document of the same checklist item (or general-document slot) when staff marked it `REJECTED` or `NEEDS_CORRECTION`, while the application is `SUBMITTED` or `UNDER_REVIEW`. A replacement is stored as a new document row with `PENDING` review. The server uses a generated UUID file name and records its private path in `APPLICATION_DOCUMENT`. Downloads pass through an authorization check; the stored filesystem path is never returned to the applicant.

For production deployment, place the storage directory on a protected persistent volume, restrict filesystem permissions to the application service account, maintain backups, and configure HTTPS.

## Verification status and limitations

The source structure, API/JS syntax, XML, and project file consistency can be checked in this package. A live Oracle server and Maven dependency resolution were not available in the build environment used to create this ZIP, so a full `mvn test/package` build and end-to-end Oracle execution could not be performed here. Run the build and the manual test checklist against your Oracle schema before deployment.

The prompt names `Class Based Modeling.pdf` and `CSE412 Project Progress.pdf`, but those PDFs were not included in the uploaded files. The class/table mapping in `docs/DATABASE_MAPPING.md` is therefore based on the entity names in the written brief and the supplied DDL, not on a direct review of those PDFs.

See `docs/` for the detailed database mapping, API list, manual verification steps, and known schema-level limitations.
