const bcrypt = require('bcrypt');
const http = require('http');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

const app = require('../src/app');
const { setCustomEnqueuer } = require('../src/queue/scanQueue');
const { processScanJob } = require('../src/queue/worker');
const { analyzeHeaders } = require('../src/engine');
const Scan = require('../src/models/Scan');
const Origin = require('../src/models/Origin');
const User = require('../src/models/User');

describe('HeaderGuard API Integration Tests', () => {
  let mongod;
  let mockServer;
  let mockPort;
  let viewerToken;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());

    mockServer = http.createServer((_req, res) => {
      res.writeHead(200, {
        'Content-Type': 'text/html',
        'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin'
      });
      res.end('<html><body>Hello HeaderGuard</body></html>');
    });

    await new Promise((resolve) => mockServer.listen(0, '127.0.0.1', resolve));
    mockPort = mockServer.address().port;
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
    if (mockServer) await new Promise((resolve) => mockServer.close(resolve));
  });

  test('register always assigns viewer role, and protected routes enforce RBAC', async () => {
    const firstReg = await request(app).post('/api/auth/register').send({
      name: 'First User',
      email: 'viewer1@headerguard.test',
      password: 'Password123!'
    });
    expect(firstReg.status).toBe(201);
    expect(firstReg.body.user.role).toBe('viewer');
    viewerToken = firstReg.body.token;

    // Seeded admin logs in cleanly and can access analyst/admin routes
    const passwordHash = await bcrypt.hash('AdminPass123!', 10);
    await User.create({
      name: 'Admin User',
      email: 'admin@headerguard.test',
      passwordHash,
      role: 'admin'
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@headerguard.test',
      password: 'AdminPass123!'
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('admin');

    const allowed = await request(app)
      .get('/api/labels/queue')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(allowed.status).toBe(200);

    // Viewer cannot access analyst/admin routes
    const denied = await request(app)
      .get('/api/labels/queue')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(denied.status).toBe(403);
  });

  test('POST /api/scans requires authentication and valid authorization checkbox', async () => {
    const unauth = await request(app).post('/api/scans').send({
      url: 'https://example.com',
      authorized: true
    });
    expect(unauth.status).toBe(401);

    const res = await request(app)
      .post('/api/scans')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        url: 'https://example.com',
        authorized: false
      });
    expect(res.status).toBe(400);
  });

  test('end-to-end scan pipeline against local mock headers returns expected score, class, and PDF/JSON', async () => {
    // Use custom enqueuer that fetches from local mock server via Node http (bypassing port restriction only for test mock)
    setCustomEnqueuer(async (scanId) => {
      const mockHeaders = await new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${mockPort}/`, (r) => resolve(r.headers)).on('error', reject);
      });
      const analysis = analyzeHeaders(mockHeaders, {
        isHttps: true,
        httpsRedirectInfo: { status: 'permanent', isHttps: true }
      });
      await Scan.findByIdAndUpdate(scanId, {
        status: 'done',
        progressStep: 'done',
        headersRaw: analysis.headersRaw,
        parsed: analysis.parsed,
        headerScores: analysis.headerScores,
        score: analysis.score,
        riskIndex: analysis.riskIndex,
        riskClass: analysis.riskClass,
        findings: analysis.findings,
        features: analysis.features,
        rulesVersion: analysis.rulesVersion
      });
    });

    const createRes = await request(app)
      .post('/api/scans')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        url: 'https://example.com',
        authorized: true
      });
    expect(createRes.status).toBe(202);
    const { scanId } = createRes.body;

    const getRes = await request(app)
      .get(`/api/scans/${scanId}`)
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.status).toBe('done');
    expect(getRes.body.score).toBeGreaterThan(50);
    expect(getRes.body.findings.some((f) => f.id === 'HSTS_MISSING')).toBe(true);

    const jsonRes = await request(app)
      .get(`/api/scans/${scanId}/report.json`)
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.text).toContain('not a full security test');

    const pdfRes = await request(app)
      .get(`/api/scans/${scanId}/report.pdf`)
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');
  });

  test('worker blocks opted-out origins', async () => {
    const origin = await Origin.create({
      url: 'https://optout-site.example',
      hostname: 'optout-site.example',
      optOut: true
    });
    const scan = await Scan.create({
      originId: origin._id,
      url: 'https://optout-site.example/',
      authorized: true
    });
    const processed = await processScanJob(scan._id);
    expect(processed.status).toBe('failed');
    expect(processed.error).toMatch(/opted out/i);
  });
});
