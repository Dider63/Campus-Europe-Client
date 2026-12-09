# Country ও Visa Type Image Upload — Setup Guide

এই আপডেটে Country এবং Visa Type record-এর জন্য আলাদা image upload আছে। আগের data, visa rules, fee history বা user account পরিবর্তন হয় না।

## 1) Oracle SQL আগে চালান (একবারই)

SQL Developer-এ **Spring Boot-এর সাথে একই Oracle user/schema** নির্বাচন করুন। একটি backup নিয়ে নিচের file চালান:

`database/2026_11_add_card_images.sql`

যে দুইটি column যোগ হবে:

```sql
ALTER TABLE country ADD (image_path VARCHAR2(500));
ALTER TABLE visa_type ADD (image_path VARCHAR2(500));
```

এগুলো nullable; পুরোনো row-তে NULL থাকবে। এই migration আগে চালানো থাকলে আবার চালাবেন না (ORA-01430 error)। পুরোনো `database/original_schema.sql` আবার চালাবেন না। **`vw_visa_catalog` পরিবর্তন প্রয়োজন নেই**, কারণ নতুন Java query `country`/`visa_type` join করে image read করে।

## 2) Uploaded image কোথায় থাকবে

Default folder: `${project root}/data/card-images/` (যে directory থেকে Spring Boot চালানো হচ্ছে তার relative)। Oracle-এ picture bytes বা BLOB নয়, শুধু generated path (example `/media/images/<uuid>.png`) থাকবে।

Production-এ একই folder persist করার জন্য environment variable দিন:

`CARD_IMAGE_DIR=/absolute/path/to/persistent/card-images`

Windows PowerShell উদাহরণ: `$env:CARD_IMAGE_DIR='D:\NahidImages'`

এই directory-তে application process-এর **write permission** থাকতে হবে। শুধু ZIP copy/updated JAR deploy করলেই আগের uploaded files আসবে না—এই folder-ও backup/restore করতে হবে।

## 3) Admin panel থেকে upload

1. Admin হিসেবে login করুন এবং `/admin.html` খুলুন।
2. **Countries** form-এ country name, destination code-এর নিচে **Country card image** থেকে একটি file নির্বাচন করুন; preview দেখুন; **Save country** চাপুন। Existing country-তে ছবি দিতে row-এর **Edit** button ব্যবহার করুন।
3. **Visa types** form-এ **Visa type card image** থেকে ছবি নির্বাচন করুন এবং **Save visa type** চাপুন।
4. ছবি বদলাতে Edit -> নতুন file select -> Save। ছবি সরাতে Edit -> **Remove existing image** tick -> Save। কোনো image না দিলে আগের image বজায় থাকবে (edit করার সময়)।
5. Homepage refresh করুন। Country card-এ country image দেখাবে; **Available visa options** card-এ visa type image আগে দেখাবে। Visa type-এর image না থাকলে সেই rule-এর destination country image দেখাবে; দুটোই না থাকলে text-only card দেখাবে। একই নিয়ম `/catalog.html` এবং `/visa-details.html`-এও কাজ করে।

Only PNG and JPEG supported, each <= 5 MiB and <= 20 megapixels. File content is checked server-side, and uploads are restricted to ADMIN + CSRF-protected API. Public URLs use `/media/images/<server-generated-id>.jpg|png`.

## 4) API changes

- POST `/api/admin/card-images` (multipart `file`) -> `data.imagePath` (ADMIN only)
- POST/PUT `/api/admin/countries` -> optional JSON field `imagePath` (string or null)
- POST/PUT `/api/admin/visa-types` -> optional JSON field `imagePath` (string or null)
- GET `/api/countries`, GET `/api/visa-types` now include `imagePath`
- GET `/api/visa-catalog`, GET `/api/visa-rules/{id}` now include `countryImagePath` and `visaTypeImagePath`
- GET `/media/images/{generated-name}` -> image bytes, public

For PUT: omitting `imagePath` preserves the old image; explicit null clears it. For security, only an existing server-uploaded image reference may be stored.

## 5) সমস্যা হলে

- **ORA-00904 IMAGE_PATH**: Migration চালানো হয়নি অথবা ভুল Oracle schema-তে চালানো হয়েছে।
- **Image 404**: Uploaded images-এর directory missing/moved, `CARD_IMAGE_DIR` changed, অথবা server filesystem persistence lost।
- **Permission denied / upload failed**: `CARD_IMAGE_DIR` writable কি না দেখুন।
- **Image does not appear**: Admin list-এর preview দেখুন এবং browser refresh করুন; visa type image থাকলে সেটি country image-এর উপর priority পাবে।

**Testing note:** UI flow, validation wiring and static checks have been tested with simulated API responses. এখানে live Oracle বা complete Maven build run করা সম্ভব হয়নি; আপনার environment-এ migration, application startup ও full save-to-DB upload flow verify করতে হবে।
