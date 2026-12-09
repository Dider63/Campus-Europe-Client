-- Read-only diagnostic. Run as the same Oracle schema user configured in application.properties.
SELECT USER AS connected_session_user,
       SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') AS current_schema
  FROM DUAL;

SELECT COUNT(*) AS user_account_rows FROM user_account;
SELECT COUNT(*) AS app_role_rows FROM app_role;
SELECT role_id, role_name FROM app_role ORDER BY role_name;

SELECT u.user_id,
       u.username,
       u.account_status,
       CASE
           WHEN LENGTH(u.password_hash) = 60
            AND SUBSTR(u.password_hash, 1, 4) IN ('$2a$', '$2b$', '$2y$')
           THEN 'BCRYPT_FORMAT_OK'
           ELSE 'INVALID_OR_PLACEHOLDER'
       END AS password_format,
       (SELECT COUNT(*) FROM user_role ur WHERE ur.user_id = u.user_id) AS role_link_count,
       (SELECT LISTAGG(r.role_name, ', ') WITHIN GROUP (ORDER BY r.role_name)
          FROM user_role ur JOIN app_role r ON r.role_id = ur.role_id
         WHERE ur.user_id = u.user_id) AS assigned_roles,
       (SELECT COUNT(*) FROM applicant a WHERE a.user_id = u.user_id) AS applicant_profile_count,
       (SELECT COUNT(*) FROM staff_profile s WHERE s.user_id = u.user_id AND s.is_active = 'Y') AS active_staff_profile_count
  FROM user_account u
 WHERE LOWER(u.username) IN ('dider', 'azad', 'ayesha.demo', 'nabil.demo', 'farhan.staff', 'mim.consultant')
 ORDER BY u.username;

-- Verify country records available to the registration form.
SELECT country_id, country_name, is_active FROM country WHERE UPPER(country_name)='BANGLADESH';
-- Verify three-role invariant.
SELECT role_name FROM app_role ORDER BY role_name;
SELECT username, account_status FROM user_account WHERE LOWER(username) IN ('dider','azad');
