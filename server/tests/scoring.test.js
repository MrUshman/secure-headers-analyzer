const { analyzeHeaders } = require('../src/engine');
const { computeCohensKappa } = require('../src/services/kappa');

describe('RBSA Scoring Engine & Findings', () => {
  test('scores a fully hardened HTTPS header set as 100 Low risk', () => {
    const result = analyzeHeaders(
      {
        'Content-Security-Policy':
          "default-src 'self'; script-src 'self' 'nonce-xyz'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Resource-Policy': 'same-origin'
      },
      {
        isHttps: true,
        httpsRedirectInfo: { status: 'permanent', isHttps: true }
      }
    );

    expect(result.score).toBe(100);
    expect(result.riskIndex).toBe(0);
    expect(result.riskClass).toBe('low');
    expect(result.findings).toHaveLength(0);
  });

  test('scores empty headers over HTTP as Critical with high findings', () => {
    const result = analyzeHeaders(
      {},
      {
        isHttps: false,
        httpsRedirectInfo: { status: 'none', isHttps: false },
        hasLoginForm: true
      }
    );

    expect(result.score).toBe(0);
    expect(result.riskIndex).toBe(100);
    expect(result.riskClass).toBe('critical');
    expect(result.overrideReasons.length).toBeGreaterThanOrEqual(1);
    expect(result.findings.some((f) => f.id === 'CSP_MISSING')).toBe(true);
    expect(result.findings.some((f) => f.id === 'HSTS_MISSING')).toBe(true);
  });

  test('supports N/A applicability for COOP and CORP without penalizing score', () => {
    const result = analyzeHeaders(
      {
        'Content-Security-Policy':
          "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
      },
      {
        isHttps: true,
        httpsRedirectInfo: { status: 'permanent', isHttps: true },
        applicability: { coop: false, corp: false }
      }
    );

    expect(result.headerScores.coop).toBeNull();
    expect(result.headerScores.corp).toBeNull();
    expect(result.score).toBe(100);
  });

  test('computes Cohen kappa accurately', () => {
    const res = computeCohensKappa([
      ['low', 'low'],
      ['high', 'high'],
      ['critical', 'critical'],
      ['moderate', 'high']
    ]);
    expect(res.pairCount).toBe(4);
    expect(res.observedAgreement).toBe(0.75);
    expect(res.kappa).toBeGreaterThan(0.6);
  });
});
