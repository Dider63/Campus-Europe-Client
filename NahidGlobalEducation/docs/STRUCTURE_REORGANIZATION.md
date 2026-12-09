# Brainfy v14-style structure (Nahid Global Education)

This edition reorganizes the supplied November 2026 Nahid Global project to
follow the **layered folder and naming conventions** of the supplied Brainfy v14 project.

```text
NahidGlobalEducation/
  pom.xml                            # Spring Boot / Maven entry point
  src/main/java/com/nahidglobal/
    NahidGlobalApplication.java     # @SpringBootApplication (v14: BrainfyApplication)
    controller/                      # HTTP routes; calls the service layer
    dto/                             # RegisterRequest, CountryRequest, ... and response DTOs
    entity/                          # UserAccount (Oracle JDBC projection)
    repository/                      # Oracle SQL and stored procedure calls
    service/                         # Validation and business rules
    security/                        # SecurityConfig, session auth, current user
    config/                          # Oracle connectivity startup check
    exception/                       # Business and HTTP errors
  src/main/resources/
    application.properties           # Original datasource and settings
    static/                          # Original HTML / CSS / JS / images
  src/test/java/com/nahidglobal/     # Unit tests
  database/                          # Original Oracle schema + migrations
  docs/                              # API, workflow, setup and architecture guides
  scripts/                           # Smoke test
```

## How to read code (the v14 path)

Example: `RegisterRequest` -> `AuthController.register()` ->
`AuthService.register()` -> `AccountRepository` / `CatalogRepository` -> Oracle.

Example: `ApplicationDetailsRequest` -> `ApplicationController.update()` ->
`ApplicationService.updateDetails()` -> `ApplicationRepository.saveDetails()` -> Oracle.

### Compatibility decisions

* The `com.nahidglobal` base package and `NahidGlobalApplication` name match v14's
  `com.brainfy` and `BrainfyApplication` naming pattern.
* Each JSON-writing endpoint now takes a named `*Request` DTO. These DTOs inherit
  `RequestPayload` (a Jackson-compatible `Map`), so **all original JSON keys,
  value types and omitted-vs-null distinctions** continue through to the existing
  service validation. Auth registration and application creation also have typed
  `*Response` records with unchanged JSON field names.
* **We intentionally did not switch from Spring JDBC to JPA.** The supplied Oracle
  schema uses triggers, sequences, stored procedures and SQL joins. Converting to
  JPA simply to imitate v14 could change SQL behavior and break runtime workflows.
  This is a v14-style *source organization*, not a database implementation swap.
* All original URLs, response envelopes, security settings, datasource properties,
  static pages and database SQL remain unchanged.
* Original application.properties defaults to HTTP port **8082**. The local
  PowerShell launcher and setup URLs are aligned to 8082. Override via `SERVER_PORT`.

## Run and verify

1. Open the `NahidGlobalEducation` directory (containing `pom.xml`) in IntelliJ.
2. Use JDK **21**, configure Oracle `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`.
3. Follow the original `README.md` and `docs/UPDATED_PROJECT_GUIDE.md` for
   Oracle schema creation/upgrade and Google Meet OAuth prerequisites.
4. Run `mvn clean test`, `python scripts/verify_static.py`, then
   `mvn spring-boot:run` (or run `NahidGlobalApplication`).
5. Browse to `http://localhost:8082/` (unless `SERVER_PORT` is overridden).

**Limits:** static checks do not validate real Oracle connectivity, stored
procedures, session login, file storage, or Google Meet OAuth. These need an
actual configured database and Google credentials.
