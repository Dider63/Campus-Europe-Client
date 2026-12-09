## নতুন ফিচার: account ছাড়া appointment booking

Homepage-এর **Book appointment** section থেকে visitor name, email, date এবং time দিয়ে account ছাড়াই request করতে পারবে। Existing Oracle database হলে `database/2026_12_public_appointments.sql` একবার Run Script (F5) করুন। Staff confirm করার পর email-এ Google Meet link পাঠাতে SMTP environment variables configure করুন। বিস্তারিত: `docs/PUBLIC_APPOINTMENTS_BN.md`।

# Nahid Global Education — Brainfy v14-এর মতো structure

এই ZIP-এ **Nahid Global project-ই আছে**, Brainfy-এর কোনো Java code বা
Brainfy-এর database বসানো হয়নি। শুধু তোমার চেনা v14-এর মতো package, class
naming এবং controller → service → repository workflow সাজানো হয়েছে।

## নতুন Feature: Dropdown + Profile photo (Oracle migration লাগবে)

এই version ব্যবহার করার **আগে একবার** `database/2026_11_add_profile_photo.sql` run করো।
SQL: `ALTER TABLE USER_ACCOUNT ADD (PROFILE_PHOTO_FILE VARCHAR2(255));`
পুরো নির্দেশনা: `docs/DROPDOWN_AND_PROFILE_PHOTO_BN.md`।

## Public contact details (updated)

Call: **01819-851900** · WhatsApp: **+370 660 65627** · Facebook: https://www.facebook.com/nahidglobaleducation · Instagram: https://www.instagram.com/mridul358/ ।
Homepage/Contact page/footer-এ link গুলো আছে। আলাদা number override: `NGE_PUBLIC_CONTACT_PHONE`, `NGE_PUBLIC_WHATSAPP_PHONE`। আরও তথ্য: `docs/CONTACT_BUTTONS_AND_FOOTER_BN.md`। **এই contact update-এর জন্য SQL লাগবে না।**

## প্রথমে কোথা থেকে শুরু করবে?

IntelliJ-এ ZIP-এর `NahidGlobalEducation` folder open করবে — **যে folder-এর
ভিতরে `pom.xml` আছে**। `src/main/java/com/nahidglobal` expand করবে।

```text
NahidGlobalEducation/
├─ pom.xml                         Spring Boot + Maven
├─ src/main/java/com/nahidglobal/
│  ├─ NahidGlobalApplication.java  এখানে Run (v14: BrainfyApplication)
│  ├─ controller/                   URL এবং HTTP request handle করে
│  ├─ dto/                          ...Request / ...Response — v14-এ যেমন দেখো
│  ├─ entity/                       Oracle table থেকে পাওয়া Java data
│  ├─ repository/                   Database query / Oracle procedure
│  ├─ service/                      Business logic এবং validation
│  ├─ security/                     SecurityConfig, login/session/user context
│  ├─ config/                       Oracle startup/connection check
│  └─ exception/                    Error handling
├─ src/main/resources/
│  ├─ application.properties        Database, port ও file settings
│  └─ static/                       HTML / CSS / JS / images
├─ src/test/java/com/nahidglobal/   Tests
├─ database/                        Original Oracle SQL
└─ docs/                            আরও documentation
```

## v14-এর সাথে মিলিয়ে বোঝার সহজ পদ্ধতি

| Brainfy v14 | Nahid Global (এই ZIP) |
|---|---|
| `com.brainfy.BrainfyApplication` | `com.nahidglobal.NahidGlobalApplication` |
| `controller/UsersController` | `controller/AuthController`, `ProfileController` |
| `dto/RegisterRequest` | `dto/RegisterRequest` |
| `service/AuthService` | `service/AuthService` |
| `repository/UsersRepository` | `repository/AccountRepository` |
| `entity/Users` | `entity/UserAccount` (JDBC model) |
| `security/SecurityConfig` | `security/SecurityConfig` |

**একটা গুরুত্বপূর্ণ difference:** v14-এ `JpaRepository` ব্যবহার করা হয়েছে।
Nahid Global-এর original project `JdbcTemplate` + Oracle stored procedure,
sequence এবং trigger ব্যবহার করে। Database implementation JPA-তে পাল্টালে
আগের application ঠিকমতো run না করার ঝুঁকি থাকত, তাই database code পাল্টাইনি।

## কোডের flow বুঝতে ২টা example

**১. Register**

```text
static/register.html + static/js/auth.js
      ↓ POST /api/auth/register
RegisterRequest.java
      ↓
AuthController.register()
      ↓
AuthService.register()           ← validation + password hashing
      ↓
AccountRepository + CatalogRepository
      ↓
Oracle USER_ACCOUNT / APPLICANT / USER_ROLE
      ↓
RegisterResponse → JSON → frontend
```

**২. Visa application-এর details update**

```text
static/js/application.js
      ↓ PUT /api/applications/{id}
ApplicationDetailsRequest
      ↓
ApplicationController.update()
      ↓
ApplicationService.updateDetails()  ← মালিকানা / date / status validation
      ↓
ApplicationRepository.saveDetails() ← Oracle SQL
```

প্রথমে Controller-এ URL খুঁজবে, তারপর সংশ্লিষ্ট Service method পড়বে,
সবশেষে Repository-তে SQL দেখবে। Data request বুঝতে DTO খুলবে।

`dto/RequestPayload.java`-র classগুলো original JSON-এর সব key অক্ষত
রাখে; তাই field missing আর explicit `null`-এর পার্থক্য হারায় না। DTO-তে
field-ভিত্তিক typed accessor থাকলেও existing validation `RequestValues`
ও service-এ আছে।

## চালানোর নিয়ম

1. JDK **21** এবং Maven configure করবে।
2. Oracle database-এ `database/`-এর আগের schema/role migration অনুযায়ী
   টেবিল তৈরি/আপডেট থাকতে হবে। Populated DB-তে `original_schema.sql`
   আবার চালাবে না।
3. IntelliJ Run Configuration বা terminal-এ `DB_URL`, `DB_USERNAME`,
   `DB_PASSWORD` দেবে। Example: `.env.example` (real password দেবে, ZIP-এ নেই)।
4. Terminal-এ `mvn clean test` এবং `mvn spring-boot:run` চালাবে,
   অথবা `NahidGlobalApplication.java` Run করবে।
5. Browser: `http://localhost:8082/`। `SERVER_PORT` বদলালে সেই port ব্যবহার করবে।

Static check: `python scripts/verify_static.py` এবং
`python scripts/verify_structure.py`। Full runtime confirmation-এর জন্য
তোমার Oracle DB, session login, uploaded documents এবং Google Meet OAuth
সেটআপে পরীক্ষা করতে হবে। আরও বিস্তারিত: `docs/STRUCTURE_REORGANIZATION.md`
এবং `docs/UPDATED_PROJECT_GUIDE.md`।
