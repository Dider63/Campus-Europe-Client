> **Note:** For the 2026 updated version, see `docs/UPDATED_PROJECT_GUIDE.md` first; earlier material may refer to legacy role names and features.

# Manual integration and acceptance test checklist

Run these checks against a non-production Oracle schema created from `database/original_schema.sql`. Use separate browser sessions for applicant, staff, consultant, and admin users. Confirm that the database rows/history are consistent after every write.

## Build and deployment

- [ ] JDK 21 is selected (`java -version`).
- [ ] Maven resolves dependencies and `mvn clean test` passes.
- [ ] `mvn package` creates `target/nahid-global-education-1.0.0.jar`.
- [ ] `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` point to the expected Oracle service/schema.
- [ ] The application starts and can execute `SELECT 1 FROM DUAL` through the configured pool.
- [ ] `FILE_STORAGE_DIR` is writable by the application process and is outside `static/`.
- [ ] Application is served over HTTPS in a deployment where `SESSION_COOKIE_SECURE=true`.

## Authentication and role protection

- [ ] `GET /api/auth/csrf` returns a token and header name.
- [ ] An applicant can register with an active nationality country.
- [ ] Duplicate username and duplicate email are rejected by Oracle unique constraints with a safe conflict message.
- [ ] Registration stores a BCrypt hash in `USER_ACCOUNT.PASSWORD_HASH`, not the supplied password.
- [ ] Login rejects incorrect credentials, inactive accounts, locked accounts, and inactive staff profiles.
- [ ] Successful login creates an authenticated session; logout invalidates it.
- [ ] A non-admin cannot access `/api/admin/**`.
- [ ] An applicant cannot create a staff account or assign themselves a privileged role.
- [ ] A logged-in applicant cannot read another applicant's application, document download, payment, invoice, or academic record.
- [ ] POST/PUT/PATCH/DELETE without a valid CSRF token is rejected.

## Visa catalogue and application workflow

- [ ] Country, visa type, visa rule, fee/currency, and checklist data shown in the catalogue come from Oracle.
- [ ] Destination and nationality filters apply to `VW_VISA_CATALOG`.
- [ ] Inactive visa types/rules do not appear in the public catalogue.
- [ ] Applicant can create a draft only for a matching active visa rule/nationality.
- [ ] `CREATE_VISA_APPLICATION` creates the row, fee/currency/processing snapshot, and initial `DRAFT` history.
- [ ] The application detail `MERGE` inserts a new `APPLICATION_DETAILS` row and subsequent saves update it.
- [ ] Invalid passport issue/expiry dates are rejected.
- [ ] Applicant cannot edit an application after submission.
- [ ] Submission rejects missing required personal/passport fields.
- [ ] Submission rejects missing required checklist documents.
- [ ] Submission rejects a latest required document in `REJECTED` or `NEEDS_CORRECTION` state.
- [ ] Successful submission updates the application to `SUBMITTED` and records history once through `SUBMIT_VISA_APPLICATION`.
- [ ] Status tracking displays the current status and all history records.

## Document management

- [ ] Applicant can upload a valid PDF, PNG, JPG, or JPEG to an owned DRAFT application.
- [ ] An unsupported extension, mismatched file signature, oversized file, or empty upload is rejected.
- [ ] An applicant cannot upload to another user's application or an already-submitted application without a correction request.
- [ ] After submission, an applicant can replace only the latest document marked `REJECTED` or `NEEDS_CORRECTION` while status is `SUBMITTED` or `UNDER_REVIEW`.
- [ ] A replacement is inserted as a new `PENDING` document row and is then visible to staff for re-review.
- [ ] A document with a checklist item not attached to the selected visa rule is rejected by the Oracle trigger.
- [ ] Re-uploading an item creates a new document record and leaves previous history intact.
- [ ] Applicant sees review state and note but not the private `FILE_PATH`.
- [ ] Staff can mark documents ACCEPTED, REJECTED, or NEEDS_CORRECTION and the review timestamp is set by the trigger.
- [ ] Applicant can download only their own uploaded documents; staff roles can download accessible documents.
- [ ] A missing file on disk returns a safe not-found response.

## Staff case management

- [ ] Staff/consultant can search the accessible application queue by status and applicant name/email/application ID.
- [ ] Staff can see application detail, uploaded documents, and status history.
- [ ] Staff status changes call `SET_VISA_APP_STATUS`; `VISA_APPLICATION` and `APPLICATION_STATUS_HISTORY` stay in sync.
- [ ] Staff cannot set `DRAFT` or `SUBMITTED` through the staff status endpoint.
- [ ] Invalid status values and disallowed status transitions are rejected.
- [ ] A rejection requires a staff note; APPROVED and REJECTED are terminal states.
- [ ] A user with inactive staff profile cannot authenticate as staff or perform staff actions.

## Payments and invoices

- [ ] Staff can record a manual payment; the `TRG_PAYMENT_BI` trigger fills fee/currency snapshot.
- [ ] Partial and fully-paid amounts are correctly labelled.
- [ ] A payment amount that exceeds the remaining fee is rejected.
- [ ] Applicant sees payment records only for their own application, including service fee, recognized amount paid, and remaining balance.
- [ ] Staff can update payment amount/status/method/reference.
- [ ] Updates cannot make recognized PARTIAL/PAID totals exceed the fee snapshot.
- [ ] FAILED, REFUNDED, CANCELLED, and PENDING amounts are excluded from recognized paid totals.
- [ ] Applicants cannot record or update payment entries.
- [ ] Invoice view shows the applicant/application/fee/payment data and can be printed.
- [ ] Invoice clearly indicates that it is a manual payment record and not a gateway receipt.

## Consultation workflow

- [ ] Applicant can request an appointment with a future date/time and valid duration.
- [ ] Invalid duration and past requested times are rejected.
- [ ] Staff can confirm a REQUESTED appointment and optionally store a staff-supplied meeting link.
- [ ] Staff can mark a CONFIRMED appointment as COMPLETED.
- [ ] Staff can cancel REQUESTED or CONFIRMED appointments.
- [ ] Applicant can cancel only their own REQUESTED appointment.
- [ ] No synthetic conferencing link or claim of email delivery is generated.

## Academic and university features

- [ ] Applicant can create, list, and update only their own academic records.
- [ ] Invalid graduation years are rejected by service/database validation.
- [ ] Applicant can browse the university directory.
- [ ] Staff can read an applicant's academic records.
- [ ] Staff recommendation creation rejects an academic record belonging to a different applicant.
- [ ] Recommended universities, rank, and notes are saved to `RECOMMENDATION_UNIVERSITY`.
- [ ] Applicant sees only their own recommendations and the non-guarantee disclaimer.

## Administrator master data and reports

- [ ] Admin can create/update countries and visa types.
- [ ] Admin can create/update/deactivate visa rules; duplicate visa-type/destination/nationality combinations are rejected.
- [ ] Admin fee changes call `UPDATE_VISA_RULE_FEE` and create `VISA_RULE_FEE_HISTORY` rows.
- [ ] Admin can create/update checklist items and attach/detach rule-specific checklist associations.
- [ ] Admin can create staff/consultant accounts with bcrypt password hashes.
- [ ] Admin can update staff profile status and permitted staff roles.
- [ ] Admin cannot remove their own ADMIN role through the role-management form.
- [ ] Admin can create/update universities.
- [ ] Admin report numbers, destination/visa-type groupings, and recent applications agree with direct Oracle queries and are visible in the dashboard.

## Role-specific frontend

- [ ] Applicant dashboard offers catalogue, applications, consultations, and education actions.
- [ ] Agency staff dashboard offers review/document/payment/appointment actions.
- [ ] Consultant dashboard offers consultation and university recommendation actions.
- [ ] Administrator dashboard offers administration and reporting.
- [ ] Navigation hides links outside the user's role; backend endpoints independently enforce permissions.
- [ ] Forms display success and error feedback and disable submit buttons while requests are running.
- [ ] Layout remains usable on narrow mobile screens and wide desktop screens.
