# Oracle connection troubleshooting (Windows / IntelliJ IDEA)

## 1. Confirm which connect identifier works in SQL Developer

Open the saved connection and press **Test**. Use the radio button that is actually selected and succeeds:

| SQL Developer Basic connection | Spring Boot `DB_URL` |
|---|---|
| SID selected, value `xe` | `jdbc:oracle:thin:@localhost:1521:XE` |
| Service name selected, value `xe` | `jdbc:oracle:thin:@//localhost:1521/xe` |

Do not select one format based only on the text in the connection list; inspect the **SID / Service name** radio selection in the Basic tab.

## 2. Set the IntelliJ environment variables

1. Open **Run → Edit Configurations**.
2. Select the run configuration that launches `com.nahidglobal.NahidGlobalApplication`.
3. In **Environment variables**, set exactly one value for each key:

```text
DB_URL=jdbc:oracle:thin:@localhost:1521:XE
DB_USERNAME=SYSTEM
DB_PASSWORD=<the same password that succeeds in SQL Developer>
SERVER_PORT=8082
```

If SQL Developer uses **Service name** `xe`, replace only DB_URL with `jdbc:oracle:thin:@//localhost:1521/xe`. Do not paste the placeholder text including angle brackets as the password. The value in DB_PASSWORD must be the actual database password.

Environment variables override `application.properties`, so a stale value in IntelliJ can override the URL or password that appears in the editor. Remove duplicate or outdated DB_URL, DB_USERNAME, and DB_PASSWORD entries. The project intentionally does not commit the real database password.

## 3. Read the first Oracle error, not the final stack frame

Run `NahidGlobalApplication` and look in the Run console for the first `ORA-` code. The startup check now emits an actionable hint:

- `ORA-01017`: username/password invalid. Test the same credentials in SQL Developer and re-enter DB_PASSWORD.
- `ORA-12505`: SID not registered. Use the SID shown in SQL Developer, or its Service name option if that is the working connection mode.
- `ORA-12514`: service name not registered. Use the Service name shown in SQL Developer, or its SID option if that is the working connection mode.
- `ORA-12541`: listener is not running or port 1521 is unavailable. Start the Oracle listener and re-test SQL Developer.
- `ORA-28000`: Oracle account is locked. Ask a DBA to unlock it.
- `ORA-28001`: Oracle password expired. Change it in SQL Developer and update DB_PASSWORD.
- `ORA-00942`: the connected schema cannot see the application tables. The app must connect as the schema owner (the screenshots show `SYSTEM.USER_ACCOUNT`) or have explicit grants.

On successful startup, the console prints the Oracle session user, current schema, and counts for USER_ACCOUNT and APP_ROLE. The browser login page is served only while Spring Boot is running; `Failed to fetch` means the browser cannot reach the backend and is not itself proof of a wrong applicant password.

## 4. Verify the schema from SQL Developer

Run `database/diagnose_authentication.sql` in the same connection/schema. Its first row should show the intended connected session user. It should list the expected demo users, password format, and assigned roles. Do not re-run the original DDL over tables that already exist.

## One-command Windows launch

From the project root, run `powershell -ExecutionPolicy Bypass -File .\run-local.ps1`. The script prompts for the Oracle password as a hidden secure-string input and sets the connection variables only for that process. The supplied screenshot has the **SID** radio option selected with `xe`, so the default is SID mode. To use Service name mode, only do so when that radio option is selected and Test succeeds: `powershell -ExecutionPolicy Bypass -File .\run-local.ps1 -ConnectionMode ServiceName -ConnectName xe`.

Run `database/test_oracle_connection.sql` in SQL Developer to check the connected schema and required tables. A successful connection to Oracle alone is not enough if the app tables were created under a different schema.
