> **Note:** For the 2026 updated version, see `docs/UPDATED_PROJECT_GUIDE.md` first; earlier material may refer to legacy role names and features.

# Corrected build and Oracle connection notes

## Compile error shown in IntelliJ

The login controller returns `ResponseEntity<ApiResponse<Map<String, Object>>>`, but `ApiResponse.error()` was declared to return only `ApiResponse<Void>`. This caused the generic type-inference errors on the missing-credentials and failed-login response lines in `AuthController.java`.

`ApiResponse.error()` is now generic (`<T> ApiResponse<T>`), allowing the endpoint's expected response type to be inferred. A regression test was added at `src/test/java/com/visaagency/dto/ApiResponseTest.java`.

## Oracle XE connection

The supplied SQL Developer connection is configured with host `localhost`, port `1521`, and SID `XE`. The application default is therefore:

```text
jdbc:oracle:thin:@localhost:1521:XE
```

The default database username is `SYSTEM`. The password is not stored in project files. Set `DB_PASSWORD` in the environment used by Maven or IntelliJ IDEA. Set that local environment variable to the password supplied for the Oracle account.

## IntelliJ IDEA setup

1. Set Project SDK to JDK 21.
2. Set the Maven runner JDK to JDK 21.
3. Reload the Maven project so dependencies are imported.
4. In the Spring Boot run configuration, set `DB_URL=jdbc:oracle:thin:@localhost:1521:XE`, `DB_USERNAME=SYSTEM`, and `DB_PASSWORD` to the local Oracle password.
5. Run the application after confirming that the Oracle XE listener is running and the supplied DDL has been executed in the connected schema.

## Verification performed for this corrected archive

- Maven `pom.xml` parses as valid XML.
- The generic type-inference correction was checked with a Java compiler compatibility snippet.
- All 14 frontend JavaScript files pass `node --check`.
- All 15 HTML pages have valid local script and stylesheet references.
- The supplied original DDL remains included unchanged.
- ZIP archive integrity is checked after packaging.

A full Maven compile/test and live Oracle connection could not be run in this environment because Maven and an Oracle database instance are not installed here. Run `mvn clean test` and `mvn package` on the development machine after Maven dependencies have been downloaded.


## Web server port conflict (port 8080 already in use)

If Spring Boot reports `Web server failed to start. Port 8080 was already in use`, another process is already listening on port 8080. This is a local port conflict, not an Oracle or Java compilation error. The application default has been changed to port `8082` (`server.port=${SERVER_PORT:8082}`).

For IntelliJ IDEA, open **Run > Edit Configurations** and set `SERVER_PORT=8082` in the environment variables. Remove any older `SERVER_PORT=8080` entry because an environment variable overrides the default in `application.properties`. After the application starts successfully, open `http://localhost:8082/`.

## Oracle startup diagnostics and failed-fetch clarification

The previous console screenshot showed Oracle JDBC (`T4CTTIfun.doRPC`) followed by Spring Boot's graceful shutdown, but the `ORA-` line was not visible in the screenshot. The root cause could not be conclusively identified from the final stack frames alone. The startup check now prints the Oracle error code and an actionable hint for common issues (invalid credentials, wrong SID/service, listener unavailable, locked/expired account, or missing schema objects). It also fails early with a clear message when `DB_PASSWORD` resolves to an empty value. No password is logged or stored in the project.

The browser's generic `Failed to fetch` message is now replaced with guidance that the backend may have stopped because of the Oracle startup failure. The project retains the SID-style default URL because the supplied SQL Developer Basic connection screenshot shows the SID option selected; the service-name alternative is documented for installations using that option.
