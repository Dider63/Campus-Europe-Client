#!/usr/bin/env python3
"""Offline source-layout smoke test; not a Spring/Oracle integration test."""
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src/main/java/com/nahidglobal'
TEST = ROOT / 'src/test/java/com/nahidglobal'
REQUIRED = ('controller', 'dto', 'entity', 'repository', 'service', 'security', 'config', 'exception')
errors = []
for d in REQUIRED:
    if not (SRC / d).is_dir(): errors.append(f'Missing package folder: {d}')
entry = SRC / 'NahidGlobalApplication.java'
if not entry.is_file() or '@SpringBootApplication' not in entry.read_text():
    errors.append('Missing main Spring Boot entry point')
security = SRC / 'security/SecurityConfig.java'
if not security.is_file() or '@Configuration' not in security.read_text():
    errors.append('Missing security/SecurityConfig.java')
try:
    pom = ET.parse(ROOT / 'pom.xml')
    ns = '{http://maven.apache.org/POM/4.0.0}'
    assert pom.getroot().findtext(ns + 'groupId') == 'com.nahidglobal'
except Exception as exc:
    errors.append(f'Invalid Maven coordinates: {exc}')
for f in sorted(SRC.rglob('*.java')):
    value = f.read_text(encoding='utf-8')
    pkg = 'com.nahidglobal' + ''.join('.' + c for c in f.relative_to(SRC).parts[:-1])
    if f'package {pkg};' not in value: errors.append(f'Incorrect package: {f.name}')
    if 'org.example' in value: errors.append(f'Old base package reference: {f.name}')
    if f.parent.name == 'controller':
        for dto in re.findall(r'@RequestBody\s+(\w+Request)\b', value):
            if not (SRC / 'dto' / (dto + '.java')).is_file():
                errors.append(f'Controller {f.name} references missing {dto}')
if not TEST.is_dir(): errors.append('Missing unit tests')
if not (ROOT / 'src/main/resources/static/index.html').is_file():
    errors.append('Missing static frontend')
if not (ROOT / 'database/original_schema.sql').is_file():
    errors.append('Missing Oracle schema')
if errors:
    for error in errors: print('FAIL:', error)
    raise SystemExit(1)
print('PASS: Maven coordinates, base packages, security, API DTO references, Java sources and assets.')
print('NOTE: This does not compile Spring Boot or exercise a real Oracle connection.')
