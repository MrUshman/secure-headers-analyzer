const { assertPublicHost, validateTargetUrl } = require('../src/scanner/ssrfGuard');

describe('SSRF Guard Security Tests', () => {
  test('blocks non-http/https protocols, credentials, and non-80/443 ports', () => {
    expect(() => validateTargetUrl('file:///etc/passwd')).toThrow(/Blocked protocol/);
    expect(() => validateTargetUrl('ftp://example.com')).toThrow(/Blocked protocol/);
    expect(() => validateTargetUrl('https://user:pass@example.com')).toThrow(/credentials/);
    expect(() => validateTargetUrl('https://example.com:8443')).toThrow(/Blocked port/);
    expect(() => validateTargetUrl('http://example.com:8080')).toThrow(/Blocked port/);
    expect(() => validateTargetUrl('https://example.com')).not.toThrow();
  });

  test('blocks localhost, 127.0.0.1, 10.x, 169.254.169.254, IPv6 loopback, and IPv4-mapped IPv6', async () => {
    await expect(assertPublicHost('localhost')).rejects.toThrow(/Blocked address range/);
    await expect(assertPublicHost('127.0.0.1')).rejects.toThrow(/Blocked address range/);
    await expect(assertPublicHost('10.0.0.1')).rejects.toThrow(/Blocked address range/);
    await expect(assertPublicHost('172.16.0.1')).rejects.toThrow(/Blocked address range/);
    await expect(assertPublicHost('192.168.1.10')).rejects.toThrow(/Blocked address range/);
    await expect(assertPublicHost('169.254.169.254')).rejects.toThrow(/Blocked address range/);
    await expect(assertPublicHost('::1')).rejects.toThrow(/Blocked address range/);
    await expect(assertPublicHost('::ffff:127.0.0.1')).rejects.toThrow(/Blocked address range/);
  });

  test('blocks DNS resolution pointing to private IP (DNS rebinding / internal alias)', async () => {
    const fakeLookup = async () => [{ address: '10.20.30.40', family: 4 }];
    await expect(assertPublicHost('evil-rebind.example.com', fakeLookup)).rejects.toThrow(
      /Blocked address range/
    );
  });

  test('allows public unicast IPs', async () => {
    const fakeLookup = async () => [{ address: '93.184.216.34', family: 4 }];
    const addrs = await assertPublicHost('example.com', fakeLookup);
    expect(addrs).toEqual([{ address: '93.184.216.34', family: 4 }]);
  });
});
