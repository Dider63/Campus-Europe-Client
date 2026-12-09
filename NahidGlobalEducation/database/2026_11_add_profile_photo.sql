-- Run once in the same Oracle schema used by the Spring Boot application.
-- Existing user profiles remain valid. Photo is optional.
ALTER TABLE USER_ACCOUNT ADD (PROFILE_PHOTO_FILE VARCHAR2(255));

-- Verify after the migration:
SELECT column_name, data_type, data_length FROM user_tab_columns
WHERE table_name = 'USER_ACCOUNT' AND column_name = 'PROFILE_PHOTO_FILE';
