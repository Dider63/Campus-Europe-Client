-- Bootstrap the first administrator after running original_schema.sql.
-- Replace both placeholders before execution. Generate the password hash with:
--   mvn -q dependency:build-classpath -Dmdep.outputFile=target/classpath.txt
--   java -cp "target/classes:$(cat target/classpath.txt)" org.example.security.PasswordHashTool 'Your-Strong-Password'
-- Run this script once as the owner of the application schema.

DECLARE
    v_user_id NUMBER(10);
BEGIN
    INSERT INTO user_account (full_name, username, password_hash, email, account_status)
    VALUES (
        'System Administrator',
        'admin',
        'REPLACE_WITH_BCRYPT_HASH',
        'admin@example.invalid',
        'ACTIVE'
    )
    RETURNING user_id INTO v_user_id;

    INSERT INTO staff_profile (user_id, staff_title, is_active)
    VALUES (v_user_id, 'Administrator', 'Y');

    INSERT INTO user_role (user_id, role_id, assigned_by_user_id)
    SELECT v_user_id, role_id, NULL
      FROM app_role
     WHERE role_name = 'ADMIN';

    IF SQL%ROWCOUNT <> 1 THEN
        RAISE_APPLICATION_ERROR(-20050, 'ADMIN role was not found in APP_ROLE. Run the supplied DDL first.');
    END IF;
END;
/
COMMIT;

-- Verify the account and role. Never display or query the password_hash in application logs.
SELECT u.user_id, u.username, u.account_status, r.role_name
  FROM user_account u
  JOIN user_role ur ON ur.user_id = u.user_id
  JOIN app_role r ON r.role_id = ur.role_id
 WHERE u.username = 'admin';
