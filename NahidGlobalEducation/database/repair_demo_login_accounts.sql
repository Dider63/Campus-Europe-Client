-- One-time repair for the four demo accounts shown in the supplied USER_ACCOUNT screenshot.
-- Run this script in SQL Developer as the schema owner that owns USER_ACCOUNT / APP_ROLE.
-- Temporary passwords are listed in docs/AUTHENTICATION_TROUBLESHOOTING.md.
-- Change each password immediately after first sign-in from My Profile > Change password.
-- This script does NOT modify the original DDL or database structure.

SET SERVEROUTPUT ON

DECLARE
    PROCEDURE reset_demo_user(
        p_username IN VARCHAR2,
        p_bcrypt_hash IN VARCHAR2,
        p_role_name IN VARCHAR2,
        p_staff_title IN VARCHAR2 DEFAULT NULL,
        p_create_applicant IN BOOLEAN DEFAULT FALSE
    ) IS
        v_user_id NUMBER(10);
        v_role_id NUMBER(10);
        v_count NUMBER;
        v_bangladesh_id NUMBER(10);
    BEGIN
        SELECT user_id
          INTO v_user_id
          FROM user_account
         WHERE LOWER(username) = LOWER(p_username);

        SELECT role_id
          INTO v_role_id
          FROM app_role
         WHERE role_name = p_role_name;

        UPDATE user_account
           SET password_hash = p_bcrypt_hash,
               account_status = 'ACTIVE'
         WHERE user_id = v_user_id;

        -- The schema intentionally stores roles in USER_ROLE, not USER_ACCOUNT.
        DELETE FROM user_role WHERE user_id = v_user_id;
        INSERT INTO user_role (user_id, role_id, assigned_by_user_id)
        VALUES (v_user_id, v_role_id, NULL);

        IF p_create_applicant THEN
            SELECT COUNT(*) INTO v_count FROM applicant WHERE user_id = v_user_id;
            IF v_count = 0 THEN
                SELECT MIN(country_id)
                  INTO v_bangladesh_id
                  FROM country
                 WHERE UPPER(TRIM(country_name)) = 'BANGLADESH'
                   AND is_active = 'Y';

                IF v_bangladesh_id IS NOT NULL THEN
                    INSERT INTO applicant (user_id, nationality_country_id)
                    VALUES (v_user_id, v_bangladesh_id);
                ELSE
                    DBMS_OUTPUT.PUT_LINE('WARNING: ' || p_username || ' can sign in, but no applicant profile was created because an active Bangladesh row was not found in COUNTRY. Add the country and create the applicant profile before using applicant workflows.');
                END IF;
            END IF;
        ELSE
            SELECT COUNT(*) INTO v_count FROM staff_profile WHERE user_id = v_user_id;
            IF v_count = 0 THEN
                INSERT INTO staff_profile (user_id, staff_title, is_active)
                VALUES (v_user_id, p_staff_title, 'Y');
            ELSE
                UPDATE staff_profile SET is_active = 'Y', staff_title = p_staff_title WHERE user_id = v_user_id;
            END IF;
        END IF;

        DBMS_OUTPUT.PUT_LINE('Repaired ' || p_username || ' with role ' || p_role_name || '.');
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(-20061, 'Missing USER_ACCOUNT row or APP_ROLE row while repairing ' || p_username || '. Confirm that the exact username exists and that the three starter roles are present.');
        WHEN TOO_MANY_ROWS THEN
            RAISE_APPLICATION_ERROR(-20062, 'Duplicate username or role name detected while repairing ' || p_username || '.');
    END;
BEGIN
    reset_demo_user(
        'ayesha.demo',
        '$2a$12$vLD0DgQ39YG.A3Kdv5BiX.4sppelUV/ExCT.kX5yt/rRESs5gH7LK',
        'USER',
        NULL,
        TRUE
    );
    reset_demo_user(
        'nabil.demo',
        '$2a$12$ZeKEbcIRvYI6ftevg50Bm.FzNz1LeIZKTV/CAmGM5cMFhQk3Y28Aq',
        'USER',
        NULL,
        TRUE
    );
    reset_demo_user(
        'farhan.staff',
        '$2a$12$k9MRc1VD5huuyZzZCBcWluZIog0eWK.c2jFZJd0YeRV8r9PX7C0AS',
        'CONSULTANT',
        'Agency Staff',
        FALSE
    );
    reset_demo_user(
        'mim.consultant',
        '$2a$12$GU8B.E4UxQGBRJ.0u9WXqOoyPmMyUUrsTToMzcmcitvGEXlSwvigi',
        'CONSULTANT',
        'Visa Consultant',
        FALSE
    );

    COMMIT;
END;
/

PROMPT Demo account repair completed. Verify below; password hashes are intentionally not selected.
SELECT u.user_id,
       u.username,
       u.account_status,
       CASE
           WHEN LENGTH(u.password_hash) = 60
            AND SUBSTR(u.password_hash, 1, 4) IN ('$2a$', '$2b$', '$2y$')
           THEN 'BCRYPT_FORMAT_OK'
           ELSE 'INVALID_OR_PLACEHOLDER'
       END AS password_format,
       (SELECT LISTAGG(r.role_name, ', ') WITHIN GROUP (ORDER BY r.role_name)
          FROM user_role ur JOIN app_role r ON r.role_id = ur.role_id
         WHERE ur.user_id = u.user_id) AS assigned_roles,
       CASE WHEN EXISTS (SELECT 1 FROM applicant a WHERE a.user_id = u.user_id) THEN 'Y' ELSE 'N' END AS has_applicant_profile,
       CASE WHEN EXISTS (SELECT 1 FROM staff_profile s WHERE s.user_id = u.user_id AND s.is_active = 'Y') THEN 'Y' ELSE 'N' END AS has_active_staff_profile
  FROM user_account u
 WHERE LOWER(u.username) IN ('ayesha.demo', 'nabil.demo', 'farhan.staff', 'mim.consultant')
 ORDER BY u.username;
