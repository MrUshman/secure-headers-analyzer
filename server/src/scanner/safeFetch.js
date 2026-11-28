const { Agent, request } = require('undici');
const { validateTargetUrl, assertPublicHost } = require('./ssrfGuard');

const DEFAULT_TIMEOUT_MS = Number(process.env.SCAN_TIMEOUT_MS || 10000);
const DEFAULT_MAX_REDIRECTS = Number(process.env.MAX_REDIRECTS || 5);
const DEFAULT_MAX_BODY_BYTES = Number(process.env.MAX_BODY_BYTES || 1048576);
const DEFAULT_USER_AGENT =
  process.env.SCAN_USER_AGENT ||
  'HeaderGuard-Scanner/1.0 (+https://github.com/MrUshman/secure-headers-analyzer)';

function createPinnedAgent(pinnedAddr, timeoutMs) {
  return new Agent({
    connect: {
      timeout: timeoutMs,
      lookup: (_hostname, opts, cb) => {
        if (opts && opts.all) {
          return cb(null, [{ address: pinnedAddr.address, family: pinnedAddr.family }]);
        }
        return cb(null, pinnedAddr.address, pinnedAddr.family);
      }
    }
  });
}

async function readBoundedBody(body, maxBytes) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of body) {
    bytes += chunk.length;
    if (bytes > maxBytes) {
      throw new Error(`Response body exceeded max size of ${maxBytes} bytes`);
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function detectLoginForm(htmlSnippet) {
  if (!htmlSnippet) return false;
  return /<input[^>]+type\s*=\s*["']?password["']?/i.test(htmlSnippet);
}

/**
 * Safely fetches an HTTP(S) endpoint, enforcing SSRF guard before the initial request
 * and before every redirect, pinning the resolved IP to prevent DNS rebinding.
 */
async function safeFetch(rawUrl, options = {}) {
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const maxRedirects = options.maxRedirects ?? DEFAULT_MAX_REDIRECTS;
  const maxBodyBytes = options.maxBodyBytes || DEFAULT_MAX_BODY_BYTES;
  const userAgent = options.userAgent || DEFAULT_USER_AGENT;
  const lookupFn = options.lookupFn;
  const checkHttpUpgrade = options.checkHttpUpgrade !== false;

  let currentUrl = validateTargetUrl(rawUrl).toString();
  const redirectChain = [];
  let finalResponse = null;
  let bodySnippet = '';

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const parsed = validateTargetUrl(currentUrl);
    const addrs = await assertPublicHost(parsed.hostname, lookupFn);
    const pinned = addrs[0];
    const dispatcher = options.dispatcher || createPinnedAgent(pinned, timeoutMs);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await request(currentUrl, {
        method: 'GET',
        dispatcher,
        signal: controller.signal,
        headers: {
          'user-agent': userAgent,
          accept: 'text/html,application/xhtml+xml,*/*;q=0.8'
        },
        maxRedirections: 0
      });

      const statusCode = res.statusCode;
      const location = res.headers?.location;

      if (statusCode >= 300 && statusCode < 400 && location) {
        // Drain body quietly before following
        if (res.body) {
          res.body.resume?.();
        }
        const nextUrl = new URL(Array.isArray(location) ? location[0] : location, currentUrl).toString();
        redirectChain.push({
          from: currentUrl,
          to: nextUrl,
          statusCode
        });
        if (hop === maxRedirects) {
          throw new Error(`Exceeded max redirects (${maxRedirects})`);
        }
        currentUrl = nextUrl;
        continue;
      }

      if (res.body) {
        bodySnippet = await readBoundedBody(res.body, maxBodyBytes);
      }

      finalResponse = {
        finalUrl: currentUrl,
        statusCode,
        headers: res.headers || {},
        redirectChain,
        hasLoginForm: detectLoginForm(bodySnippet)
      };
      break;
    } finally {
      clearTimeout(timer);
      if (!options.dispatcher && dispatcher.close) {
        await dispatcher.close().catch(() => {});
      }
    }
  }

  if (!finalResponse) {
    throw new Error('Failed to fetch target URL');
  }

  const finalParsed = new URL(finalResponse.finalUrl);
  const isHttps = finalParsed.protocol === 'https:';
  const httpsRedirectInfo = await resolveHttpsRedirectStatus(
    rawUrl,
    finalResponse,
    { timeoutMs, userAgent, lookupFn, checkHttpUpgrade, dispatcher: options.dispatcher }
  );

  return {
    ...finalResponse,
    isHttps,
    httpsRedirectInfo
  };
}

async function resolveHttpsRedirectStatus(rawUrl, finalResponse, opts) {
  const initialParsed = new URL(rawUrl);
  const isHttps = new URL(finalResponse.finalUrl).protocol === 'https:';

  if (!isHttps) {
    return { status: 'none', isHttps: false, evidence: `Served over HTTP (${finalResponse.finalUrl})` };
  }

  // If the user originally requested http://, inspect the observed redirect chain
  if (initialParsed.protocol === 'http:' && finalResponse.redirectChain.length > 0) {
    const upgradeHop = finalResponse.redirectChain.find((r) => r.to.startsWith('https://'));
    if (upgradeHop) {
      const permanent = upgradeHop.statusCode === 301 || upgradeHop.statusCode === 308;
      return {
        status: permanent ? 'permanent' : 'temporary',
        isHttps: true,
        statusCode: upgradeHop.statusCode,
        evidence: `${upgradeHop.from} -> ${upgradeHop.to} (${upgradeHop.statusCode})`
      };
    }
  }

  if (!opts.checkHttpUpgrade) {
    return { status: 'https_direct', isHttps: true, evidence: 'Fetched over HTTPS' };
  }

  // Probe HTTP origin (port 80) with SSRF guard to check if HTTP permanently redirects to HTTPS
  const httpUrl = `http://${initialParsed.hostname}${initialParsed.pathname || '/'}`;
  try {
    const addrs = await assertPublicHost(initialParsed.hostname, opts.lookupFn);
    const dispatcher = opts.dispatcher || createPinnedAgent(addrs[0], opts.timeoutMs);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(opts.timeoutMs, 5000));
    try {
      const res = await request(httpUrl, {
        method: 'HEAD',
        dispatcher,
        signal: controller.signal,
        headers: { 'user-agent': opts.userAgent },
        maxRedirections: 0
      });
      res.body?.resume?.();
      const loc = Array.isArray(res.headers?.location)
        ? res.headers.location[0]
        : res.headers?.location;
      if (res.statusCode >= 300 && res.statusCode < 400 && loc && loc.startsWith('https://')) {
        const permanent = res.statusCode === 301 || res.statusCode === 308;
        return {
          status: permanent ? 'permanent' : 'temporary',
          isHttps: true,
          statusCode: res.statusCode,
          evidence: `${httpUrl} -> ${loc} (${res.statusCode})`
        };
      }
      return {
        status: 'none',
        isHttps: true,
        statusCode: res.statusCode,
        evidence: `HTTP probe returned ${res.statusCode} without HTTPS redirect`
      };
    } finally {
      clearTimeout(timer);
      if (!opts.dispatcher && dispatcher.close) {
        await dispatcher.close().catch(() => {});
      }
    }
  } catch {
    // Port 80 unreachable/closed while HTTPS succeeded
    return {
      status: 'https_direct',
      isHttps: true,
      evidence: 'HTTPS active (HTTP port 80 closed or unreachable)'
    };
  }
}

module.exports = {
  safeFetch,
  detectLoginForm
};
