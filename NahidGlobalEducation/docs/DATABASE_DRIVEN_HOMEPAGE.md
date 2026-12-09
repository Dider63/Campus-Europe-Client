# Database-driven homepage (November 2026)

## What changed

`/index.html` (also `/`) and `/destinations.html` are **data-driven**. They do **not** contain hardcoded lists of countries, destinations, study areas, courses, prices, visa rules, or scholarship offers.

These pages use only the existing publicly permitted, read-only Spring Boot endpoints:

| Page information | Endpoint | Oracle source |
| --- | --- | --- |
| Active country names, IDs, destination codes, active status | `GET /api/countries` | `COUNTRY` (active only) |
| Active visa types | `GET /api/visa-types` | `VISA_TYPE` (active only) |
| Active visa rules, fees, currency, nationality, processing times | `GET /api/visa-catalog` | `VW_VISA_CATALOG` plus active-country checks |
| Filtered results | `GET /api/visa-catalog?visaTypeId=...&destinationCountryId=...&nationalityCountryId=...` | Same live catalog view |

The landing page's three counts are computed from returned records, not predefined values. Visa cards link to `/visa-details.html?id=<actual visaRuleId>`. Countries with active matching visa rules link to `/catalog.html?destinationCountryId=<actual countryId>`; `js/catalog.js` was updated to respect this URL filter. Country illustrations are decorative assets and are shown **only** if the corresponding country exists in the API response. Other names display a generic decorative gradient without a fabricated flag or country description.

**No fake fallbacks:** When an endpoint returns no rows, the page displays an empty state. When an endpoint fails (including database outage), the affected area displays an error and the finder is disabled rather than showing mock/demo business data.

### Why study areas are no longer shown

The supplied `database/original_schema.sql` contains `COUNTRY`, `VISA_TYPE`, `VISA_RULE`, and `UNIVERSITY` tables, but **does not include a course/study-area table**. The previous homepage's five hardcoded study areas were therefore removed and replaced with a visa-type selector backed by `VISA_TYPE`. The previously generated university-course guides and scholarship pages are **not linked from the new homepage**. To display real courses in the future, add an approved course table and corresponding read-only backend API first; do not invent course options on the frontend.

### Pages not changed

This update covers the **homepage and its linked country directory**. Other standalone marketing pages from the prior redesign remain in the ZIP, but some contain editorial sample destination, course, scholarship, and service information that is **not backed by the Oracle database**. They are deliberately not shown in the new homepage navigation. The authenticated application pages and backend workflows are unchanged.

### Important notes

- **Use Spring Boot**, not opening `index.html` directly in a file browser, because `fetch('/api/...')` requires the server to provide database JSON.
- Ensure Spring Boot can connect to your Oracle database using the environment variables documented in `README.md`.
- Country additions, edits, and deactivations in the admin panel will be reflected on the next page load. Visa rule changes likewise appear on refresh or when the form is submitted.
- If an admin adds a country without an active visa rule, the country can still appear in the directory, but is not portrayed as having an available visa option.
- Public GET endpoints were already permitted in `SecurityConfig.java`. No new unauthenticated write endpoints were created.
- `scripts/build_public_site.py` now skips `index.html` and `destinations.html`, so rebuilding legacy static marketing pages will not silently overwrite the database-driven implementations.

### Files to customize

- `src/main/resources/static/index.html` — homepage layout and non-data-bearing UI labels.
- `src/main/resources/static/destinations.html` — active-country directory layout.
- `src/main/resources/static/js/database-public.js` — safe API calls, rendering, filtering, and empty states.
- `src/main/resources/static/css/database-public.css` — page-specific styling.
- `src/main/resources/static/js/catalog.js` — uses initial URL query parameters for live country links.

### Verification

`python scripts/verify_static.py` checks local references, JavaScript parseability (if Node is available), and that the homepage does not contain preloaded country and course options. Browser interaction tests were also performed against mock JSON shaped like the existing controllers' API responses. **These are not tests against your actual Oracle records**, and a complete local Spring Boot + Oracle smoke test remains necessary.
