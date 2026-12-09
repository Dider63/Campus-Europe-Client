# Applicant / academic / university / payment dropdown এবং Profile Photo

## আগে Oracle-এ একবার এই migration চালাবে

Application যে Oracle schema ব্যবহার করছে, সেই schema-তে `database/2026_11_add_profile_photo.sql` ফাইলের SQL run করো:

```sql
ALTER TABLE USER_ACCOUNT ADD (PROFILE_PHOTO_FILE VARCHAR2(255));
```

আগের country ও visa type-এর image path column থাকলে সেগুলো আবার add করতে হবে না। এই feature-এর জন্য শুধু USER_ACCOUNT-এর একটি নতুন nullable column দরকার। কোনো data reset বা table drop করবে না। দ্বিতীয়বার একই query চালাবে না।

## নতুন dropdown

- **Universities > Create recommendation**: Applicant = `Full name (Applicant ID)`। শুধু staff/admin দেখতে ও submit করতে পারে।
- Applicant বদলালে **Academic record** dropdown-এ সেই applicant-এর database academic records দেখা যাবে: `Qualification (record ID) · year`। Academic record না থাকলে আগে applicant-কে academic record create করতে হবে।
- **Universities** dropdown-এ `University Name (ID) · Country`। একাধিক option select করতে Windows-এ Ctrl অথবা Mac-এ Command ধরে click করো, range select করতে Shift। Order অনুযায়ী rank 1, 2, 3... save হয়।
- **Payments**: `Applicant name · visa type · destination (Application #ID)`। Applicant role-এ নিজের records, consultant/admin-এ তাদের authorized records দেখানো হয়। Application select করলে payment history লোড হবে।
- Dropdown-এর label গুলো database থেকে আসে। Option `value`-এ প্রকৃত numeric ID পাঠানো হয়, কারণ backend-এর foreign keys numeric। Display text-এর সঙ্গে ID দেখানো হয়।

## Profile photo

1. Login -> Profile -> Profile photo -> PNG/JPEG select।
2. Preview দেখবে; **Upload photo** চাপলে actual file server-এ save হবে এবং তার random filename `USER_ACCOUNT.PROFILE_PHOTO_FILE`-এ save হবে।
3. Reload করে আবার একই photo দেখতে পারবে। **Remove photo** দিয়ে delete করা যায়। সব USER / CONSULTANT / ADMIN নিজের photo manage করতে পারে।
4. Per-user image retrieval endpoint: `GET /api/profile/photo` (authenticated; শুধু logged-in user-এর নিজের photo)। Upload: `POST /api/profile/photo` (multipart field `file`, CSRF secured)। Remove: `DELETE /api/profile/photo`।
5. Photo PNG/JPEG, সর্বোচ্চ 5 MiB, image header validated, সর্বোচ্চ 20 megapixels। Unsupported file rejected।

### Persistent storage

Photo folder defaults to `./data/profile-photos` relative to the application's startup working directory; files are intentionally NOT under `/static`. Deployment-এ `PROFILE_PHOTO_DIR` environment variable দিয়ে permanent writable folder set করো, যেমন `/var/lib/nahid/profile-photos`। Server restart/redeploy-এর পরে image রাখতে এই folder backup/retain করতে হবে। Existing `CARD_IMAGE_DIR` আলাদা থাকবে।

### Testing notes

HTML references + JS syntax smoke check, example database-shaped API mocking, and photo storage unit-test sources are included. Oracle database connection, deployment folder permissions এবং real login/session integration অবশ্যই তোমার local Oracle environment-এ verify করতে হবে। Migration না চালালে updated profile API-তে DB error হবে।
