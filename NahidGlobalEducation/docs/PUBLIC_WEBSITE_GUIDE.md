> **November 2026 database update:** The homepage and country directory now load active country, visa-type and visa-rule records from your Spring Boot APIs. The earlier static country list and course finder were removed from those pages. See [DATABASE_DRIVEN_HOMEPAGE.md](DATABASE_DRIVEN_HOMEPAGE.md) for the live data sources and scope. Older editorial marketing pages still exist separately and are not database-backed.

# Nahid Global Education — public website redesign

## Overview

This edition adds a complete, responsive, multi-page public-facing study-abroad website, styled with **Nahid Global Education** branding and organized around the same *types* of public content found on the reference study-abroad website: countries, services, scholarships, courses, articles, consultations and institutional information. All public-facing text and artwork are newly authored for Nahid, rather than copied from the reference business.

**Tech stack:** existing Spring Boot 3 static resources, plain HTML/CSS/JavaScript. No Node or frontend build tool is necessary. All public artwork (17 SVG files) is stored locally; no external image or font service is required. The original backend, SQL schema and authenticated applicant/staff workflows remain in place.

## Open the site

With Java 21, Oracle and the original Spring Boot configuration working, run the application as documented in `README.md` and open:

- `http://localhost:8082/` — new public homepage
- `http://localhost:8082/destinations.html` — study destinations
- `http://localhost:8082/services.html` — student services
- `http://localhost:8082/scholarships.html` — scholarship guidance
- `http://localhost:8082/courses.html` — popular course areas
- `http://localhost:8082/blog.html` — study resources
- `http://localhost:8082/contact.html` — contact / account start

The public pages can also be previewed with a simple local static server for layout testing. **That will not enable the API-dependent registration, sign-in, university directory or appointment system.** Those features require Spring Boot plus its configured Oracle database.

## Generated public page inventory

- Homepage, about, leadership/team, recognition/standards, student journey, events/intakes, contact, privacy notice.
- Directory of 12 destinations: Australia, United Kingdom, United States, Canada, Ireland, New Zealand, Malaysia, Japan, Europe, Dubai/UAE, Indonesia and Germany.
- 12 corresponding destination guides (`study-in-*.html`).
- Five support/service pages: admission support, visa services, health insurance, student accommodation, scholarship guidance.
- Scholarships hub plus 12 scholarship research guides (`scholarships-in-*.html`).
- Five course guides for nursing, accounting, engineering, food and hospitality, business studies.
- Editorial resource index plus four original article pages.

In total **51 public-facing HTML files** are included. The application's existing private pages are preserved (`dashboard.html`, `appointments.html`, `documents.html`, `admin.html`, etc.).

## Site features

- Desktop dropdown navigation and mobile hamburger navigation with nested submenus.
- Responsive home hero, destination cards, services, study areas, learning guides and call-to-action sections.
- Functional on-page destination and article search/filter.
- Interactive course/destination explorer that displays related **local guide links**, not invented live university results.
- FAQ accordions, back-to-top control and keyboard-visible focus indicators.
- All local links and media references were checked automatically.
- No copied competitor logo, partner logos, claimed success metrics, addresses or fabricated testimonials.
- Contact via the existing Nahid Global Education Facebook URL from the supplied project. Consultation requests are routed through the authenticated account / appointments workflow, rather than a fake public submission endpoint.

## Edit brand colours and content

- **Global public design:** `src/main/resources/static/css/public-site.css` (CSS variables at the top of the file). Brand colours: navy `#092b49`, teal `#10838a`, warm gold `#e5ad55`.
- **Page content, menus, destinations, service descriptions, courses, articles:** `scripts/build_public_site.py`.
- **Original vector graphics:** `scripts/generate_public_art.py`, output to `src/main/resources/static/images/public/`.
- **Menu / search / finder behavior:** `src/main/resources/static/js/public-site.js`.
- **Brand logo:** `src/main/resources/static/images/nahid-global-education-logo.png` (retained from the original project).

After editing the Python page builder, regenerate all public HTML pages from the project root:

```bash
python scripts/build_public_site.py
python scripts/verify_static.py
python scripts/verify_structure.py
```

Run `python scripts/generate_public_art.py` if artwork definitions change. Python 3 standard library is all the build scripts require; no pip packages are needed.

## Authentication and security

`SecurityConfig.java` now permits the public-facing HTML routes and leaves all applicant, consultant and administrator screens behind the original authorization rules. It also preserves the API's existing role requirements, CSRF strategy and session authentication. The new public website does not add any API endpoints or bypass protected workflows.

## Before deploying

1. Replace any general text with **verified** business information and ensure your public contact details, physical office addresses, privacy policy and staff biographies are accurate. No unsupported phone numbers or office locations were invented.
2. Add real, consented student testimonials only if you have supporting records and permission to publish them.
3. If you do have verified university partners, add their logos only if authorized and ensure the listed partnership is current.
4. Configure the original Oracle database environment variables and verify user account flows independently.
5. Test all public and authenticated pages in your actual Spring Boot deployment, including the mobile menu, links, session cookies, and API workflows.

**Scope note:** The redesigned public site follows the reference site's high-level information architecture and marketing-page patterns, with original Nahid-specific design, layout details, illustrations, colours and wording. It is **not** a pixel-perfect copy of every component or a copy of the reference business's HTML/CSS/JS/assets. Forms relying on private services in the reference site are not reproduced as if they were working in Nahid's backend.
