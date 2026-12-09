-- Run ONCE in SQL Developer against the same Oracle schema configured by the application.
-- Additive and backward-compatible: existing registered-applicant appointments are preserved.
-- Guest appointments use a NULL applicant_id plus guest_name and guest_email.

ALTER TABLE consultant_appointment MODIFY (applicant_id NULL);
ALTER TABLE consultant_appointment ADD (
    guest_name  VARCHAR2(150),
    guest_email VARCHAR2(254)
);
ALTER TABLE consultant_appointment ADD CONSTRAINT ck_appt_owner CHECK (
    applicant_id IS NOT NULL OR (guest_name IS NOT NULL AND guest_email IS NOT NULL)
);

CREATE INDEX ix_consult_appt_guest_email ON consultant_appointment (guest_email);

-- Verify the new columns and nullable applicant relationship:
SELECT column_name, nullable, data_type, data_length
FROM user_tab_columns
WHERE table_name = 'CONSULTANT_APPOINTMENT'
  AND column_name IN ('APPLICANT_ID', 'GUEST_NAME', 'GUEST_EMAIL')
ORDER BY column_name;

SELECT constraint_name, status
FROM user_constraints
WHERE table_name = 'CONSULTANT_APPOINTMENT'
  AND constraint_name = 'CK_APPT_OWNER';
