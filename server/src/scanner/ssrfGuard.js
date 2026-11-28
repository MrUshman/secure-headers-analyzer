const dns = require('dns');
const ipaddr = require('ipaddr.js');

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);
const ALLOWED_PORTS = new Set(['', '80', '443']);

function validateTargetUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format');
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    throw new Error(`Blocked protocol: ${parsed.protocol}`);
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs containing credentials are not allowed');
  }
  if (!ALLOWED_PORTS.has(parsed.port)) {
    throw new Error(`Blocked port: ${parsed.port}`);
  }
  if (!parsed.hostname) {
    throw new Error('Missing hostname');
  }

  return parsed;
}

function assertIpIsUnicast(addressStr) {
  const ip = ipaddr.parse(addressStr);
  const range = ip.range();
  if (range !== 'unicast') {
    throw new Error(`Blocked address range: ${range}`);
  }
  if (ip.kind() === 'ipv6' && ip.isIPv4MappedAddress()) {
    const mapped = ip.toIPv4Address();
    const mappedRange = mapped.range();
    if (mappedRange !== 'unicast') {
      throw new Error(`Blocked address range: ${mappedRange}`);
    }
  }
}

/**
 * Resolves DNS for hostname and verifies all returned IPs are public unicast.
 * Returns the resolved addresses so callers can pin an IP and prevent DNS rebinding.
 */
async function assertPublicHost(hostname, lookupFn = dns.promises.lookup) {
  const cleanHost = String(hostname).replace(/^\[|\]$/g, '').toLowerCase();
  if (cleanHost === 'localhost' || cleanHost.endsWith('.localhost') || cleanHost.endsWith('.local')) {
    throw new Error('Blocked address range: loopback');
  }

  if (ipaddr.isValid(cleanHost)) {
    assertIpIsUnicast(cleanHost);
    return [{ address: cleanHost, family: ipaddr.parse(cleanHost).kind() === 'ipv6' ? 6 : 4 }];
  }

  const addrs = await lookupFn(cleanHost, { all: true });
  if (!Array.isArray(addrs) || addrs.length === 0) {
    throw new Error(`DNS resolution failed for ${cleanHost}`);
  }

  for (const a of addrs) {
    assertIpIsUnicast(a.address);
  }

  return addrs;
}

module.exports = {
  validateTargetUrl,
  assertPublicHost,
  assertIpIsUnicast
};
