> **Note:** For the 2026 updated version, see `docs/UPDATED_PROJECT_GUIDE.md` first; earlier material may refer to legacy role names and features.

# Phase 1 — Oracle schema analysis and application mapping

## Source basis

This map is grounded in the provided `Visa_Processing_Agency DDL.sql` and the written master project prompt. The two PDFs named by the prompt (`Class Based Modeling.pdf` and `CSE412 Project Progress.pdf`) were not attached, so an exact diagram-to-class comparison cannot be performed. Class names below follow the written brief and are mapped only where the DDL supports them.

## Schema inventory

The DDL creates **21 tables**, **17 sequences**, **22 triggers** (17 ID-generation triggers and 5 validation/update triggers), **4 stored procedures**, and **2 views**. It also creates indexes for common lookup relationships and seeds the four application roles.

### 1. Accounts and roles

| Logical entity | Oracle object | Important mapping |
|---|---|---|
| User | `USER_ACCOUNT` | `user_id`, `full_name`, `username`, `password_hash`, `email`, `account_status`, timestamps |
| Role | `APP_ROLE` | `role_id`, unique `role_name` |
| User-role association | `USER_ROLE` | Composite PK (`user_id`, `role_id`), assignment timestamp and optional assigner |
| Applicant profile | `APPLICANT` | One-to-one `user_id`, phone, nationality country FK |
| Staff profile | `STAFF_PROFILE` | One-to-one `user_id`, title, active flag |

A user can have one or more roles through `USER_ROLE`; role names are read by joining `APP_ROLE`. There is no `role` column in `USER_ACCOUNT`. The role seed rows are `APPLICANT`, `AGENCY_STAFF`, `CONSULTANT`, and `ADMIN`.

### 2. Country, visa catalogue, and rule configuration

| Logical entity | Oracle object | Important mapping |
|---|---|---|
| Country / nationality | `COUNTRY` | `country_id`, `country_name`, `destination_code`, `is_active` |
| Visa category | `VISA_TYPE` | `visa_type_id`, `type_name`, description, active flag |
| Checklist definition | `CHECKLIST_ITEM` | `checklist_item_id`, item name/description, active flag |
| Visa rule | `VISA_RULE` | Connects visa type + destination country + applicant nationality; contains fee, currency, processing time, active flag, update metadata |
| Rule checklist | `VISA_RULE_CHECKLIST` | Composite PK (`visa_rule_id`, `checklist_item_id`), required flag, display order, instructions |
| Fee audit | `VISA_RULE_FEE_HISTORY` | Old/new fee and currency, changed time/user, note |

`VISA_RULE` has a unique key over (`visa_type_id`, `destination_country_id`, `nationality_country_id`). This is the source of nationality-specific visa options, fees, and processing estimates. `VISA_TYPE` does not own fee/processing attributes.

### 3. Applications and documents

| Logical entity | Oracle object | Important mapping |
|---|---|---|
| Visa application | `VISA_APPLICATION` | Applicant FK, visa-rule FK, application/submission timestamps, status, fee/currency/processing snapshots, update metadata |
| Application details | `APPLICATION_DETAILS` | One-to-one with `VISA_APPLICATION`; passport, personal, residence, travel, and additional information |
| Uploaded document | `APPLICATION_DOCUMENT` | Application FK, optional checklist FK, file name/type/path, uploader, review status/reviewer/date/note |
| Status event | `APPLICATION_STATUS_HISTORY` | Application FK, status, timestamp, optional staff FK, note |

`APPLICATION_DETAILS.application_id` is both its PK and FK. The database allows nullable detail columns; the Java service additionally requires passport number, passport issue/expiry dates, date of birth, address, and travel purpose before submission. The DDL checks passport expiry occurs after issue date when both are present.

### 4. Payment and consultation

| Logical entity | Oracle object | Important mapping |
|---|---|---|
| Payment record | `PAYMENT_RECORD` | Application FK, service fee/currency, amount paid, date, status, invoice number, method, transaction reference, recording staff |
| Consultation appointment | `CONSULTANT_APPOINTMENT` | Applicant FK, requested/confirmed time, duration, optional meeting link, appointment status, confirming staff |

Payment statuses are `PENDING`, `PARTIAL`, `PAID`, `FAILED`, `REFUNDED`, and `CANCELLED`. Appointment statuses are `REQUESTED`, `CONFIRMED`, `CANCELLED`, and `COMPLETED`. There is no gateway transaction table or integration in the supplied design; the application records manual payment entries only.

### 5. Academic and university recommendation

| Logical entity | Oracle object | Important mapping |
|---|---|---|
| Academic record | `ACADEMIC_RECORD` | Applicant FK, qualification, result, graduation year |
| University | `UNIVERSITY` | Country FK, name, website, entry criteria |
| Recommendation | `UNIVERSITY_RECOMMENDATION` | Applicant FK + academic-record FK, suggested timestamp, recommendation note |
| Recommended university | `RECOMMENDATION_UNIVERSITY` | Composite PK (`recommendation_id`, `university_id`), optional rank and match note |

`UNIVERSITY_RECOMMENDATION` has a composite foreign key (`academic_record_id`, `applicant_id`) to `ACADEMIC_RECORD`, ensuring the selected academic record belongs to the recommended applicant. The Java service verifies the same association before creating staff-assisted recommendations.

## Existing views

### `VW_VISA_CATALOG`

Joins active visa rules to visa type, destination country, and applicant nationality. It returns rule ID, type, destination, nationality, service fee, currency, processing time, and last-updated timestamp. The public catalog repository reads this view rather than rebuilding a separate catalog table.

### `VW_APPLICATION_TRACKING`

Joins applications to applicant/user, visa rule, visa type, destination, and nationality. It returns application ID/date/submission date/status, applicant identity, visa description keys, and fee/currency/processing snapshots. Applicant and staff tracking APIs use this view and add application-specific update notes/history from the base table/history table.

## Sequences and triggers

The 17 sequences are:

`SEQ_COUNTRY`, `SEQ_VISA_TYPE`, `SEQ_CHECK_ITEM`, `SEQ_USER_ACCOUNT`, `SEQ_APP_ROLE`, `SEQ_APPLICANT`, `SEQ_STAFF_PROFILE`, `SEQ_VISA_RULE`, `SEQ_VAPP`, `SEQ_FEE_HIST`, `SEQ_APP_DOC`, `SEQ_STATUS_HIST`, `SEQ_PAYMENT`, `SEQ_CONSULT_APPT`, `SEQ_ACADEMIC`, `SEQ_UNIVERSITY`, and `SEQ_UNIV_RECOM`.

Each has a `BEFORE INSERT` trigger for its corresponding surrogate key. The triggers fire only when the incoming ID is null. The application omits those IDs from inserts and reads `CURRVAL` after the trigger has run, using the same Spring transaction-bound connection. It does not call `NEXTVAL` itself.

The 17 `BEFORE INSERT` ID triggers are `TRG_COUNTRY_BI`, `TRG_VTYPE_BI`, `TRG_CHECKITEM_BI`, `TRG_USER_BI`, `TRG_ROLE_BI`, `TRG_APPLICANT_BI`, `TRG_STAFF_BI`, `TRG_VRULE_BI`, `TRG_VAPP_BI`, `TRG_FEEHIST_BI`, `TRG_DOC_BI`, `TRG_STATUS_BI`, `TRG_PAYMENT_BI`, `TRG_APPT_BI`, `TRG_ACADEMIC_BI`, `TRG_UNIVERSITY_BI`, and `TRG_UREC_BI`. Two of these also perform business logic: `TRG_VAPP_BI` validates applicant nationality and snapshots fee/currency/processing time; `TRG_PAYMENT_BI` fills fee and currency from the application snapshot when omitted.

The five additional validation/update triggers are:

- `TRG_DOC_CHECK_MATCH`: rejects a document checklist item that is not attached to the application's visa rule.
- `TRG_VRULE_UPDATED_BU`: refreshes `VISA_RULE.last_updated` on updates.
- `TRG_DOC_REVIEW_BU`: sets document review timestamp when a non-pending review state changes.
- `TRG_USER_UPDATED_BU`: refreshes account update timestamp.
- `TRG_APPDET_UPDATED_BU`: refreshes application-details update timestamp.

Together these are 17 ID-generating triggers plus 5 additional triggers, for 22 total.

## Existing stored procedures used by the application

| Procedure | Application use |
|---|---|
| `CREATE_VISA_APPLICATION(p_applicant_id, p_visa_rule_id, p_application_id OUT)` | Creates a draft application and returns the generated application ID; inserts initial `DRAFT` history |
| `SUBMIT_VISA_APPLICATION(p_application_id)` | Locks the row, requires `DRAFT`, verifies latest required documents are not rejected/need correction, changes status to `SUBMITTED`, and inserts history |
| `SET_VISA_APP_STATUS(p_application_id, p_new_status, p_updated_by_staff_id, p_status_note)` | Applies staff-controlled status change and inserts status history |
| `UPDATE_VISA_RULE_FEE(p_visa_rule_id, p_new_service_fee, p_new_currency_code, p_changed_by_user_id, p_change_note)` | Validates and updates fee/currency and records the previous/new values in fee history |

These procedures are invoked through JDBC `CallableStatement`; the Java layer does not replace their database-side logic.

## Constraint and workflow dependencies

- Unique username/email prevent duplicate user accounts.
- Unique country name/destination code, visa type name, and role name protect master data.
- Applicant and staff `user_id` values are unique, implementing one profile per corresponding account type.
- Foreign keys preserve application, user, country, visa rule, checklist, payment, appointment, and academic recommendation relationships.
- Check constraints validate account, country/type/checklist/staff active flags, visa/application/document/payment/appointment statuses, nonnegative amounts, checklist order, appointment duration, graduation year, and passport-date order.
- Required document completeness is checked inside `SUBMIT_VISA_APPLICATION`; checklist membership is checked by `TRG_DOC_CHECK_MATCH`.
- Nationality compatibility is checked in `TRG_VAPP_BI` and also checked before application creation in Java for a clearer user message.

## Application class-to-table map from the written brief

| Brief model | Actual database object(s) |
|---|---|
| `User` | `USER_ACCOUNT` |
| `Role` | `APP_ROLE`, `USER_ROLE` |
| `Applicant` | `APPLICANT` + `USER_ACCOUNT` |
| `StaffProfile` | `STAFF_PROFILE` + `USER_ACCOUNT` |
| `Country` | `COUNTRY` |
| `VisaType` | `VISA_TYPE` |
| `VisaRule` | `VISA_RULE` |
| `ChecklistItem` | `CHECKLIST_ITEM`, `VISA_RULE_CHECKLIST` |
| `VisaApplication` | `VISA_APPLICATION` |
| `ApplicationDetails` | `APPLICATION_DETAILS` |
| `ApplicationDocument` | `APPLICATION_DOCUMENT` |
| Application status history | `APPLICATION_STATUS_HISTORY` |
| `PaymentRecord` | `PAYMENT_RECORD` |
| `ConsultantAppointment` | `CONSULTANT_APPOINTMENT` |
| `AcademicRecord` | `ACADEMIC_RECORD` |
| `University` | `UNIVERSITY` |
| `UniversityRecommendation` | `UNIVERSITY_RECOMMENDATION`, `RECOMMENDATION_UNIVERSITY` |

## Schema limitations that shape the implementation

1. **No application/staff assignment table.** There is no relationship that assigns an individual case to a specific staff member. The staff queue therefore shows all applications to staff/consultant/admin roles; no fake assignment logic is added.
2. **No payment gateway.** `PAYMENT_RECORD` stores manual/offline payment information. The application does not process card details or claim gateway success.
3. **External appointment integrations require configuration.** Staff can create real Google Meet spaces through the Google Meet API after agency OAuth setup, or supply a verified Meet URL manually. SMTP credentials are optional; when configured, the confirmed meeting link is emailed to the appointment contact. The original Oracle schema stores appointment data, while guest name/email fields are added by the public-appointments update.
4. **No staff activity audit table.** Application status history and document review metadata are available, but a general staff-action audit log cannot be persisted without adding a schema object.
5. **No analytics/report table.** Reports are computed from existing tables/views with SQL aggregations.
6. **No class-diagram/progress PDFs were uploaded.** This document maps the written brief's listed classes to the DDL; it does not claim to validate the absent PDFs.

No database table or view beyond the supplied DDL is introduced.
