> **Note:** For the 2026 updated version, see `docs/UPDATED_PROJECT_GUIDE.md` first; earlier material may refer to legacy role names and features.

# REST API reference

All responses except file downloads use the envelope:

```json
{
  "success": true,
  "message": "Human-readable result",
  "data": {},
  "timestamp": "2026-01-01T00:00:00Z"
}
```

Errors use the same envelope with `success:false`. Authentication is session-based. `POST`, `PUT`, `PATCH`, and `DELETE` requests require the CSRF token returned by `GET /api/auth/csrf`; send it in the returned header (normally `X-XSRF-TOKEN`). All API paths are same-origin.

## Authentication and profile

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/auth/csrf` | Public | Obtain CSRF header name/token |
| POST | `/api/auth/register` | Public | Register applicant only |
| POST | `/api/auth/login` | Public | Authenticate and create a session |
| POST | `/api/auth/logout` | Authenticated | Invalidate the session |
| GET | `/api/auth/me` | Authenticated | Current user profile and roles |
| GET | `/api/profile` | Authenticated | Read own profile |
| PUT | `/api/profile` | Authenticated | Update own name/email and applicant phone/nationality |

Applicant registration JSON: `fullName`, `username`, `email`, `password`, `nationalityCountryId`, optional `phone`. The backend assigns only the `APPLICANT` role.

## Visa catalogue

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/countries` | Public | Active countries |
| GET | `/api/visa-types` | Public | Active visa types |
| GET | `/api/visa-catalog` | Public | Active rules; optional `destinationCountryId`, `nationalityCountryId`, `visaTypeId` filters |
| GET | `/api/visa-rules/{id}` | Public | Rule details |
| GET | `/api/visa-rules/{id}/checklist` | Public | Required/optional checklist entries |

## Applications and tracking

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/applications` | Applicant | Create a draft using `visaRuleId` and `CREATE_VISA_APPLICATION` |
| GET | `/api/applications` | Applicant or staff | List own applications or staff-accessible applications |
| GET | `/api/applications/{id}` | Owner or staff | Application and details |
| PUT | `/api/applications/{id}` | Applicant owner, DRAFT only | Save application details |
| POST | `/api/applications/{id}/submit` | Applicant owner, DRAFT only | Submit using `SUBMIT_VISA_APPLICATION` |
| GET | `/api/applications/{id}/status-history` | Owner or staff | Status timeline |
| GET | `/api/staff/applications` | Staff/consultant/admin | Search applications; optional `status` and `q` |
| PUT | `/api/staff/applications/{id}/status` | Staff/consultant/admin | Staff status change through `SET_VISA_APP_STATUS` |

Application detail fields accepted by `PUT /api/applications/{id}`: `passportNumber`, `passportIssueDate`, `passportExpiryDate`, `dateOfBirth`, `gender`, `maritalStatus`, `occupation`, `residentialAddress`, `travelPurpose`, `expectedArrivalDate`, `additionalInfo`. Dates use `YYYY-MM-DD`.

Staff status JSON: `status` and optional `note`. Staff may set `UNDER_REVIEW`, `PROCESSING`, `EMBASSY`, `APPROVED`, or `REJECTED`; application submission remains the applicant/procedure workflow. Allowed transitions are `SUBMITTED → UNDER_REVIEW/REJECTED`, `UNDER_REVIEW → PROCESSING/REJECTED`, `PROCESSING → EMBASSY/APPROVED/REJECTED`, and `EMBASSY → PROCESSING/APPROVED/REJECTED`. `APPROVED` and `REJECTED` are terminal; a rejection requires a staff note.

## Documents

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/applications/{id}/documents` | Applicant owner | Multipart upload: optional `checklistItemId`, required `file`; unrestricted for DRAFT, or limited to the latest `REJECTED`/`NEEDS_CORRECTION` item while SUBMITTED/UNDER_REVIEW |
| GET | `/api/applications/{id}/documents` | Owner or staff | List uploaded documents and review outcomes |
| GET | `/api/documents/{id}/download` | Owner or staff | Authorized file download |
| PUT | `/api/documents/{id}/review` | Staff/consultant/admin | JSON `reviewStatus` and optional `reviewNote` |

Review values: `PENDING`, `ACCEPTED`, `REJECTED`, `NEEDS_CORRECTION`. A new upload for the same checklist item is retained as a new document row; the submission procedure evaluates the newest document ID for that checklist item. After submission, applicants may upload a replacement only for a latest document marked `REJECTED` or `NEEDS_CORRECTION` while the application is `SUBMITTED` or `UNDER_REVIEW`; a replacement returns that item to `PENDING` review.

## Payments and invoices

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/applications/{id}/payments` | Owner or staff | List payment records |
| POST | `/api/applications/{id}/payments` | Staff/consultant/admin | Record a manual/offline payment (`amountPaid`, optional `paymentMethod`, `transactionReference`) |
| PUT | `/api/payments/{id}` | Staff/consultant/admin | Update amount, status, method, and reference |
| GET | `/api/payments/{id}/invoice` | Owner or staff | Retrieve invoice details for browser printing |

Payment statuses: `PENDING`, `PARTIAL`, `PAID`, `FAILED`, `REFUNDED`, `CANCELLED`. Amounts counted toward the fee total are records in `PARTIAL` or `PAID` state. A payment update that would make recognized payments exceed the application's fee snapshot is rejected.

## Appointments

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/appointments` | Applicant | Request appointment: optional ISO local `requestedDatetime`, optional `durationMinutes` |
| POST | `/api/public/appointments` | Public (no account) | Request appointment with `name`, `email`, and ISO local `requestedDatetime`; staff confirmation emails the meeting link when SMTP is configured |
| GET | `/api/appointments` | Applicant or staff | List own or staff-accessible appointments |
| PUT | `/api/appointments/{id}/confirm` | Staff/consultant/admin | Confirm a requested appointment; optional confirmed time and staff-provided meeting link |
| PUT | `/api/appointments/{id}/complete` | Staff/consultant/admin | Mark a CONFIRMED appointment completed |
| PUT | `/api/appointments/{id}/cancel` | Owner or staff | Applicant can cancel a REQUESTED appointment; staff can cancel REQUESTED or CONFIRMED |

## Academic records and university recommendations

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/academic-records` | Applicant | Create own academic record |
| GET | `/api/academic-records` | Applicant | List own academic records |
| PUT | `/api/academic-records/{id}` | Applicant owner | Update own academic record |
| GET | `/api/staff/applicants/{applicantId}/academic-records` | Staff/consultant/admin | Read an applicant's academic records |
| GET | `/api/universities` | Authenticated | University directory; optional `countryId` filter |
| GET | `/api/university-recommendations` | Applicant or staff | Applicants see own; staff can optionally filter by `applicantId` |
| POST | `/api/university-recommendations` | Staff/consultant/admin | Create a staff-assisted recommendation with an applicant, academic record, note, and optional `universities` array |

No admissions decision or admission guarantee is generated.

## Administration

All `/api/admin/**` routes require `ADMIN`.

| Method | Path | Purpose |
|---|---|---|
| GET, POST | `/api/admin/countries` | List/create country |
| PUT | `/api/admin/countries/{id}` | Update country and active flag |
| GET, POST | `/api/admin/visa-types` | List/create visa type |
| PUT | `/api/admin/visa-types/{id}` | Update visa type |
| GET, POST | `/api/admin/visa-rules` | List/create nationality/destination-specific rules |
| PUT | `/api/admin/visa-rules/{id}` | Update a visa rule |
| PATCH | `/api/admin/visa-rules/{id}/active` | Activate/deactivate rule |
| PUT | `/api/admin/visa-rules/{id}/fee` | Update fee/currency through `UPDATE_VISA_RULE_FEE` |
| GET | `/api/admin/visa-rules/{id}/fee-history` | Read fee history |
| POST | `/api/admin/visa-rules/{id}/checklist` | Create/update checklist association |
| DELETE | `/api/admin/visa-rules/{id}/checklist/{itemId}` | Remove checklist association |
| GET, POST | `/api/admin/checklist-items` | List/create checklist item |
| PUT | `/api/admin/checklist-items/{id}` | Update checklist item |
| GET, POST | `/api/admin/staff` | List/create staff profile and account |
| PUT | `/api/admin/staff/{userId}` | Update staff profile/account status |
| PUT | `/api/admin/staff/{userId}/roles` | Replace permitted staff roles |
| GET, POST | `/api/admin/universities` | List/create university |
| PUT | `/api/admin/universities/{id}` | Update university |
| GET | `/api/admin/reports/dashboard` | SQL-derived admin analytics |

## Reports

`GET /api/reports/dashboard` gives a role-appropriate staff dashboard summary to staff/consultant/admin; administrators receive the detailed SQL aggregates. The admin report includes total applicants and applications, status counts, pending/completed payment counts, consultation counts, destination and visa-type groupings, and recent applications.

## HTTP and security notes

- `201 Created` is used for new registrations, draft applications, uploads, payment records, appointments, academic records, and staff-created recommendations.
- `400 Bad Request` covers validation/business-rule failures.
- `401 Unauthorized` indicates no valid authenticated session.
- `403 Forbidden` indicates a role/ownership restriction.
- `404 Not Found` indicates a missing or inaccessible resource (ownership checks deliberately avoid revealing another applicant's record).
- `409 Conflict` covers database constraint/uniqueness conflicts.
- File downloads are binary responses rather than JSON envelopes.


### Authentication password change
- `PUT /api/auth/change-password` — authenticated; requires `currentPassword`, `newPassword`, and `confirmPassword`. New passwords must be at least 10 characters and at most 72 UTF-8 bytes for BCrypt.
