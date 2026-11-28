/**
 * Parses Content-Security-Policy and Content-Security-Policy-Report-Only headers.
 * Handles multiple comma-separated policies, directives, wildcards, unsafe-*, and nonce/hash tokens.
 */
function parseDirectiveBlock(policyStr) {
  const directives = {};
  const parts = String(policyStr)
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    const tokens = part.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const name = tokens[0].toLowerCase();
    // Per CSP spec, duplicate directives within the same policy are ignored after first occurrence
    if (!directives[name]) {
      directives[name] = tokens.slice(1);
    }
  }
  return directives;
}

function splitPolicies(headerVal) {
  if (!headerVal) return [];
  // Split comma-separated CSP policies while avoiding commas inside source expressions if any
  return String(headerVal)
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
}

function analyzePolicy(directives) {
  const scriptSrc = directives['script-src'] || directives['default-src'] || [];
  const styleSrc = directives['style-src'] || directives['default-src'] || [];
  const allSources = Object.values(directives).flat();

  const hasUnsafeInline = scriptSrc.some((t) => t.toLowerCase() === "'unsafe-inline'");
  const hasUnsafeEval = scriptSrc.some((t) => t.toLowerCase() === "'unsafe-eval'");
  const hasStyleUnsafeInline = styleSrc.some((t) => t.toLowerCase() === "'unsafe-inline'");

  const hasWildcard = Object.entries(directives).some(([dir, vals]) => {
    if (dir === 'report-uri' || dir === 'report-to') return false;
    return vals.some((v) => v === '*' || v === 'http:' || v === 'https:' || v === 'data:');
  });

  const hasNonceOrHash = allSources.some((v) =>
    /^'(nonce-[A-Za-z0-9+/=_-]+|sha(256|384|512)-[A-Za-z0-9+/=_-]+)'$/i.test(v)
  );

  const hasDefaultSrc = Array.isArray(directives['default-src']);
  const hasObjectSrc = Array.isArray(directives['object-src']);
  const hasBaseUri = Array.isArray(directives['base-uri']);
  const hasFrameAncestors = Array.isArray(directives['frame-ancestors']);
  const hasUpgradeInsecure = Object.prototype.hasOwnProperty.call(
    directives,
    'upgrade-insecure-requests'
  );

  const objectSrcNone =
    hasObjectSrc &&
    directives['object-src'].length === 1 &&
    directives['object-src'][0].toLowerCase() === "'none'";

  return {
    directives,
    directiveCount: Object.keys(directives).length,
    hasDefaultSrc,
    hasObjectSrc,
    objectSrcNone,
    hasBaseUri,
    hasFrameAncestors,
    hasUpgradeInsecure,
    hasUnsafeInline,
    hasUnsafeEval,
    hasStyleUnsafeInline,
    hasWildcard,
    hasNonceOrHash
  };
}

function parseCSP(headers = {}) {
  const enforcedRaw = headers['content-security-policy'] || null;
  const reportOnlyRaw = headers['content-security-policy-report-only'] || null;

  if (!enforcedRaw && !reportOnlyRaw) {
    return {
      present: false,
      enforced: false,
      reportOnly: false,
      raw: null,
      policies: [],
      directives: {},
      hasUnsafeInline: false,
      hasUnsafeEval: false,
      hasWildcard: false,
      hasNonceOrHash: false,
      hasDefaultSrc: false,
      hasObjectSrc: false,
      hasBaseUri: false,
      hasFrameAncestors: false,
      frameAncestors: null
    };
  }

  const enforcedPolicies = splitPolicies(enforcedRaw).map(parseDirectiveBlock).map(analyzePolicy);
  const reportOnlyPolicies = splitPolicies(reportOnlyRaw)
    .map(parseDirectiveBlock)
    .map(analyzePolicy);

  const enforced = enforcedPolicies.length > 0;
  const primaryList = enforced ? enforcedPolicies : reportOnlyPolicies;
  const primary = primaryList[0] || {};

  // Combine across multiple enforced policies conservatively (all policies must be satisfied)
  const anyUnsafeInline = primaryList.some((p) => p.hasUnsafeInline);
  const anyUnsafeEval = primaryList.some((p) => p.hasUnsafeEval);
  const anyWildcard = primaryList.some((p) => p.hasWildcard);
  const anyNonceOrHash = primaryList.some((p) => p.hasNonceOrHash);
  const hasDefaultSrc = primaryList.some((p) => p.hasDefaultSrc);
  const hasObjectSrc = primaryList.some((p) => p.hasObjectSrc);
  const hasBaseUri = primaryList.some((p) => p.hasBaseUri);
  const hasFrameAncestors = primaryList.some((p) => p.hasFrameAncestors);
  const frameAncestorsPolicy = primaryList.find((p) => p.hasFrameAncestors);

  return {
    present: true,
    enforced,
    reportOnly: !enforced && reportOnlyPolicies.length > 0,
    hasReportOnlyAlso: enforced && reportOnlyPolicies.length > 0,
    raw: enforcedRaw || reportOnlyRaw,
    reportOnlyRaw,
    policies: primaryList,
    directives: primary.directives || {},
    directiveCount: primary.directiveCount || 0,
    hasUnsafeInline: anyUnsafeInline,
    hasUnsafeEval: anyUnsafeEval,
    hasWildcard: anyWildcard,
    hasNonceOrHash: anyNonceOrHash,
    hasDefaultSrc,
    hasObjectSrc,
    hasBaseUri,
    hasFrameAncestors,
    frameAncestors: frameAncestorsPolicy
      ? frameAncestorsPolicy.directives['frame-ancestors']
      : null
  };
}

module.exports = { parseCSP };
