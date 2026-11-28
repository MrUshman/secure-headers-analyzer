const { normalizeHeaders } = require('../src/engine/parsers/normalize');
const { parseCSP } = require('../src/engine/parsers/csp');
const { parseHSTS } = require('../src/engine/parsers/hsts');
const { parseXFO } = require('../src/engine/parsers/xfo');
const { parseXCTO } = require('../src/engine/parsers/xcto');
const { parseReferrerPolicy } = require('../src/engine/parsers/referrer');
const { parsePermissionsPolicy } = require('../src/engine/parsers/permissions');
const { parseCOOP } = require('../src/engine/parsers/coop');
const { parseCORP } = require('../src/engine/parsers/corp');

describe('Header Parsers', () => {
  test('normalizeHeaders handles mixed-case and duplicate headers', () => {
    const { headers, duplicates } = normalizeHeaders({
      'Content-Security-Policy': "default-src 'self'",
      'content-security-policy': "object-src 'none'",
      'X-Content-Type-Options': ['nosniff', 'nosniff']
    });
    expect(headers['content-security-policy']).toBe("default-src 'self', object-src 'none'");
    expect(duplicates['content-security-policy']).toHaveLength(2);
    expect(headers['x-content-type-options']).toBe('nosniff, nosniff');
  });

  test('parseCSP detects strict, unsafe, report-only, and missing states', () => {
    expect(parseCSP({}).present).toBe(false);

    const ro = parseCSP({ 'content-security-policy-report-only': "default-src 'self'" });
    expect(ro.present).toBe(true);
    expect(ro.reportOnly).toBe(true);
    expect(ro.enforced).toBe(false);

    const unsafe = parseCSP({
      'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline' *"
    });
    expect(unsafe.hasUnsafeInline).toBe(true);
    expect(unsafe.hasWildcard).toBe(true);

    const strict = parseCSP({
      'content-security-policy':
        "default-src 'self'; script-src 'self' 'nonce-abc123'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
    });
    expect(strict.enforced).toBe(true);
    expect(strict.hasNonceOrHash).toBe(true);
    expect(strict.hasObjectSrc).toBe(true);
    expect(strict.hasBaseUri).toBe(true);
    expect(strict.hasFrameAncestors).toBe(true);
  });

  test('parseHSTS validates max-age, includeSubDomains, preload, and malformed values', () => {
    expect(parseHSTS({}, { isHttps: true }).present).toBe(false);

    const malformed = parseHSTS({ 'strict-transport-security': 'includeSubDomains' });
    expect(malformed.malformed).toBe(true);

    const httpOnly = parseHSTS(
      { 'strict-transport-security': 'max-age=31536000; includeSubDomains' },
      { isHttps: false }
    );
    expect(httpOnly.validOverHttps).toBe(false);

    const strong = parseHSTS(
      { 'strict-transport-security': 'max-age=31536000; includeSubDomains; preload' },
      { isHttps: true }
    );
    expect(strong.validOverHttps).toBe(true);
    expect(strong.maxAge).toBe(31536000);
    expect(strong.includeSubDomains).toBe(true);
    expect(strong.preload).toBe(true);
  });

  test('parseXFO detects DENY, ALLOW-FROM, conflicting duplicates, and CSP fallback', () => {
    const csp = parseCSP({ 'content-security-policy': "frame-ancestors 'none'" });
    expect(parseXFO({}, csp).coveredByCsp).toBe(true);
    expect(parseXFO({ 'x-frame-options': 'DENY' }).valid).toBe(true);
    expect(parseXFO({ 'x-frame-options': 'ALLOW-FROM https://a.com' }).obsoleteAllowFrom).toBe(true);
    expect(parseXFO({ 'x-frame-options': 'DENY, SAMEORIGIN' }).conflictingDuplicates).toBe(true);
  });

  test('parseXCTO handles nosniff and invalid values', () => {
    expect(parseXCTO({ 'x-content-type-options': 'nosniff' }).isNoSniff).toBe(true);
    expect(parseXCTO({ 'x-content-type-options': 'invalid' }).isNoSniff).toBe(false);
  });

  test('parseReferrerPolicy uses last valid policy and classifies tier', () => {
    expect(parseReferrerPolicy({ 'referrer-policy': 'unsafe-url' }).tier).toBe('unsafe');
    expect(
      parseReferrerPolicy({ 'referrer-policy': 'unsafe-url, strict-origin-when-cross-origin' }).tier
    ).toBe('strict');
    expect(parseReferrerPolicy({ 'referrer-policy': 'origin-when-cross-origin' }).tier).toBe(
      'moderate'
    );
  });

  test('parsePermissionsPolicy counts restricted sensitive features', () => {
    const parsed = parsePermissionsPolicy({
      'permissions-policy': 'camera=(), microphone=(), geolocation=(), usb=()'
    });
    expect(parsed.present).toBe(true);
    expect(parsed.sensitiveRestrictedCount).toBe(3);
    expect(parsed.restrictedFeatures).toHaveLength(4);
  });

  test('parseCOOP and parseCORP validate safe directives', () => {
    expect(parseCOOP({ 'cross-origin-opener-policy': 'same-origin' }).isSafe).toBe(true);
    expect(parseCOOP({ 'cross-origin-opener-policy': 'unsafe-none' }).isSafe).toBe(false);
    expect(parseCORP({ 'cross-origin-resource-policy': 'same-site' }).isSafe).toBe(true);
    expect(parseCORP({ 'cross-origin-resource-policy': 'cross-origin' }).isSafe).toBe(false);
  });
});
