const crypto = require('crypto');
const { safeFetch } = require('./safeFetch');
const { normalizeHeaders } = require('../engine/parsers/normalize');

const SECURITY_HEADER_KEYS = [
  'content-security-policy',
  'content-security-policy-report-only',
  'strict-transport-security',
  'x-frame-options',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy',
  'cross-origin-resource-policy'
];

function signatureOf(headersRaw) {
  const { headers } = normalizeHeaders(headersRaw);
  const subset = {};
  for (const key of SECURITY_HEADER_KEYS) {
    if (headers[key]) subset[key] = headers[key];
  }
  return crypto.createHash('sha256').update(JSON.stringify(subset)).digest('hex');
}

/**
 * Scans multiple endpoints on the same origin (e.g. /, /login, /about, /nonexistent-404)
 * and computes header consistency = share of pages matching the primary endpoint's security headers.
 */
async function scanMultiPage(baseUrl, paths = ['/'], fetchOptions = {}) {
  const origin = new URL(baseUrl).origin;
  const uniquePaths = [...new Set(paths.map((p) => (p.startsWith('/') ? p : `/${p}`)))].slice(0, 5);

  const results = [];
  for (const path of uniquePaths) {
    const target = `${origin}${path}`;
    try {
      const res = await safeFetch(target, {
        ...fetchOptions,
        checkHttpUpgrade: path === uniquePaths[0]
      });
      results.push({
        url: target,
        finalUrl: res.finalUrl,
        statusCode: res.statusCode,
        redirectChain: res.redirectChain,
        isHttps: res.isHttps,
        httpsRedirectInfo: res.httpsRedirectInfo,
        hasLoginForm: res.hasLoginForm,
        headers: res.headers,
        signature: signatureOf(res.headers)
      });
    } catch (err) {
      results.push({
        url: target,
        error: err.message,
        statusCode: null,
        headers: {},
        signature: null
      });
    }
  }

  const primary = results.find((r) => !r.error) || results[0];
  const valid = results.filter((r) => !r.error);
  const matching = valid.filter((r) => r.signature === primary.signature).length;
  const consistency = valid.length > 0 ? Number((matching / valid.length).toFixed(2)) : 0;

  return {
    primary,
    endpoints: results.map(({ headers: _h, ...rest }) => rest),
    consistency,
    anyLoginForm: results.some((r) => r.hasLoginForm)
  };
}

module.exports = {
  scanMultiPage,
  signatureOf
};
