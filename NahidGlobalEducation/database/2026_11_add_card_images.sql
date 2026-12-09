-- Run ONCE in SQL Developer against the same Oracle schema configured in application.properties.
-- Additive migration: existing data, keys, sequences, triggers and views are preserved.
ALTER TABLE country ADD (image_path VARCHAR2(500));
ALTER TABLE visa_type ADD (image_path VARCHAR2(500));

-- Verify the migration ran successfully:
SELECT table_name, column_name, data_type, data_length
FROM user_tab_columns
WHERE table_name IN ('COUNTRY', 'VISA_TYPE') AND column_name = 'IMAGE_PATH'
ORDER BY table_name;

-- Optional: see existing values after uploading images through the admin page.
SELECT country_id, country_name, image_path FROM country ORDER BY country_name;
SELECT visa_type_id, type_name, image_path FROM visa_type ORDER BY type_name;
