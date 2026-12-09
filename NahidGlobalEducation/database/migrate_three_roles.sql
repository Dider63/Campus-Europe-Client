-- Repair/migrate existing APP_ROLE + USER_ROLE to exactly USER, CONSULTANT, ADMIN.
-- Run as schema owner in SQL Developer (F5 / Run Script). BACK UP DATA FIRST.
-- Safe to rerun; does not reset passwords or delete accounts.
SET SERVEROUTPUT ON;
DECLARE
  v_user NUMBER;
  v_consultant NUMBER;
  v_admin NUMBER;
  v_legacy_user NUMBER;
  v_legacy_staff NUMBER;
  v_count NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM app_role WHERE role_name = 'USER';
  IF v_count = 0 THEN
    SELECT COUNT(*) INTO v_count FROM app_role WHERE role_name = 'APPLICANT';
    IF v_count > 0 THEN
      UPDATE app_role SET role_name = 'USER', description = 'Applicant/customer role' WHERE role_name = 'APPLICANT';
    ELSE
      INSERT INTO app_role (role_name, description) VALUES ('USER', 'Applicant/customer role');
    END IF;
  END IF;
  SELECT COUNT(*) INTO v_count FROM app_role WHERE role_name = 'CONSULTANT';
  IF v_count = 0 THEN
    INSERT INTO app_role (role_name, description) VALUES ('CONSULTANT', 'Consultant/staff role');
  END IF;
  SELECT COUNT(*) INTO v_count FROM app_role WHERE role_name = 'ADMIN';
  IF v_count = 0 THEN
    INSERT INTO app_role (role_name, description) VALUES ('ADMIN', 'Administrator role');
  END IF;
  SELECT role_id INTO v_user FROM app_role WHERE role_name = 'USER';
  SELECT role_id INTO v_consultant FROM app_role WHERE role_name = 'CONSULTANT';
  SELECT role_id INTO v_admin FROM app_role WHERE role_name = 'ADMIN';

  -- Choose one role per account, preserving strongest existing responsibility.
  -- The temporary table is a session-local collection in PL/SQL, not persistent DDL.
  FOR rec IN (
    SELECT u.user_id,
      CASE
        WHEN EXISTS (SELECT 1 FROM user_role ur WHERE ur.user_id=u.user_id AND ur.role_id=v_admin) THEN v_admin
        WHEN EXISTS (SELECT 1 FROM user_role ur WHERE ur.user_id=u.user_id AND ur.role_id=v_consultant) THEN v_consultant
        WHEN EXISTS (SELECT 1 FROM user_role ur JOIN app_role r ON r.role_id=ur.role_id
                     WHERE ur.user_id=u.user_id AND r.role_name='AGENCY_STAFF') THEN v_consultant
        WHEN EXISTS (SELECT 1 FROM user_role ur WHERE ur.user_id=u.user_id AND ur.role_id=v_user) THEN v_user
        WHEN EXISTS (SELECT 1 FROM user_role ur JOIN app_role r ON r.role_id=ur.role_id
                     WHERE ur.user_id=u.user_id AND r.role_name='APPLICANT') THEN v_user
        WHEN EXISTS (SELECT 1 FROM staff_profile sf WHERE sf.user_id=u.user_id) THEN v_consultant
        ELSE v_user END selected_role
    FROM user_account u
  ) LOOP
    DELETE FROM user_role WHERE user_id = rec.user_id;
    INSERT INTO user_role (user_id, role_id) VALUES (rec.user_id, rec.selected_role);
  END LOOP;

  -- Remove obsolete roles after their references have been rewritten.
  DELETE FROM app_role WHERE role_name IN ('APPLICANT', 'AGENCY_STAFF');
  -- Any non-standard extra roles have no references after reassigning all users.
  DELETE FROM app_role WHERE role_name NOT IN ('USER','CONSULTANT','ADMIN');

  INSERT INTO staff_profile (user_id, staff_title, is_active)
  SELECT ur.user_id,
    CASE WHEN ur.role_id=v_admin THEN 'Administrator' ELSE 'Consultant' END, 'Y'
  FROM user_role ur
  WHERE ur.role_id IN (v_admin, v_consultant)
    AND NOT EXISTS (SELECT 1 FROM staff_profile s WHERE s.user_id=ur.user_id);

  SELECT COUNT(*) INTO v_count FROM user_constraints
  WHERE table_name = 'USER_ROLE' AND constraint_name = 'UQ_USER_ROLE_SINGLE';
  IF v_count = 0 THEN
    EXECUTE IMMEDIATE 'ALTER TABLE user_role ADD CONSTRAINT uq_user_role_single UNIQUE (user_id)';
  END IF;
  DBMS_OUTPUT.PUT_LINE('Three-role migration completed. No account passwords were modified.');
END;
/
COMMIT;
SELECT role_name FROM app_role ORDER BY role_name;
SELECT COUNT(*) AS accounts_without_one_role
FROM user_account u WHERE (SELECT COUNT(*) FROM user_role ur WHERE ur.user_id=u.user_id) <> 1;
