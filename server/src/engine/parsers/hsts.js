/**
 * Parses Strict-Transport-Security header.
 */
function parseHSTS(headers = {}, { isHttps = true } = {}) {
  const raw = headers['strict-transport-security'] || null;
  if (!raw) {
    return {
      present: false,
      raw: null,
      validOverHttps: false,
      maxAge: null,
      includeSubDomains: false,
      preload: false,
      malformed: false
    };
  }

  const tokens = String(raw)
    .split(';')
    .map((t) => t.trim())
    .filter(Boolean);

  let maxAge = null;
  let includeSubDomains = false;
  let preload = false;
  let malformed = false;

  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (lower.startsWith('max-age=')) {
      const val = token.slice(8).trim().replace(/^"|"$/g, '');
      if (/^\d+$/.test(val)) {
        // Per RFC 6797, first max-age directive applies
        if (maxAge === null) maxAge = Number(val);
      } else {
        malformed = true;
      }
    } else if (lower === 'includesubdomains') {
      includeSubDomains = true;
    } else if (lower === 'preload') {
      preload = true;
    }
  }

  if (maxAge === null) {
    malformed = true;
  }

  return {
    present: true,
    raw,
    validOverHttps: isHttps && !malformed && maxAge > 0,
    sentOverHttpOnly: !isHttps,
    maxAge,
    includeSubDomains,
    preload,
    malformed
  };
}

module.exports = { parseHSTS };
