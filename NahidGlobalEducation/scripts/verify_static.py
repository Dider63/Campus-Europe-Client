#!/usr/bin/env python3
"""Dependency-free static smoke check. Oracle and Google require separate live testing."""
from pathlib import Path
from html.parser import HTMLParser
import subprocess

ROOT = Path(__file__).resolve().parents[1]
STATIC = ROOT / 'src/main/resources/static'
ERRORS = []
class AssetParser(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for attr in ('src', 'href'):
            url = attrs.get(attr, '')
            if url.startswith('/') and url != '/' and not url.startswith('//'):
                target = STATIC / url[1:].split('?', 1)[0].split('#', 1)[0]
                if not target.is_file(): ERRORS.append(f'{self.source.name} has missing asset: {url}')

for page in sorted(STATIC.glob('*.html')):
    AssetParser(page).feed(page.read_text(encoding='utf-8'))
for js in sorted((STATIC / 'js').glob('*.js')):
    try:
        check = subprocess.run(['node','--check', str(js)], capture_output=True, text=True)
        if check.returncode: ERRORS.append(f'JavaScript syntax: {js.name}: {check.stderr}')
    except FileNotFoundError:
        print('INFO: Node.js not installed; skipped JavaScript parser checks.')
        break
assert '<button data-logout' not in (STATIC/'catalog.html').read_text(), 'Catalog must not show Sign out'
assert '/images/public/graduates-group-hero.png' in (STATIC/'index.html').read_text(), 'Public hero must use the approved graduates photograph'
assert 'database-public.js' in (STATIC/'index.html').read_text(), 'Homepage must load the live database renderer'
assert 'database-public.js' in (STATIC/'destinations.html').read_text(), 'Country directory must load the live database renderer'
for banned in ['<option value="nursing"', '<option value="australia"', 'scholarships-in-', 'study-in-australia.html']:
    if banned in (STATIC/'index.html').read_text(): ERRORS.append(f'Hardcoded home listing: {banned}')
assert (STATIC/'images/public/graduate-hero.svg').is_file()
assert (STATIC/'css/public-site.css').is_file()
assert (STATIC/'js/public-site.js').is_file()
assert (STATIC/'destinations.html').is_file()
roles = (ROOT/'database/original_schema.sql').read_text().split('COMMIT;')[0]
for role in ['USER','CONSULTANT','ADMIN']:
    if f"VALUES ('{role}'," not in roles: ERRORS.append(f'Missing role seed {role}')
for role in ['APPLICANT','AGENCY_STAFF']:
    if f"VALUES ('{role}'," in roles: ERRORS.append(f'Legacy role seed {role}')
for file in ('register.html','profile.html'):
    if 'minlength="10"' in (STATIC/file).read_text(): ERRORS.append(f'Password minlength not updated in {file}')
assert (ROOT/'src/main/java/com/nahidglobal/service/GoogleMeetService.java').is_file()
assert (ROOT/'database/migrate_three_roles.sql').is_file()
print(f'Checked {len(list(STATIC.glob("*.html")))} HTML pages, {len(list((STATIC / "js").glob("*.js")))} JavaScript files, asset references and 3-role seeds.')
if ERRORS:
    for error in ERRORS: print('FAIL', error)
    raise SystemExit(1)
print('PASS: static smoke checks (NOT live Oracle/Google integration tests).')
