const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

const fixes = require('../src/engine/remediation/fixes.json');
const { buildFixAll } = require('../src/engine/remediation/fixAll');
const { computeRegression, finishMonitorRun } = require('../src/controllers/monitorController');
const { setCustomEnqueuer } = require('../src/queue/scanQueue');
const app = require('../src/app');
const Monitor = require('../src/models/Monitor');
const Scan = require('../src/models/Scan');

describe('7 Additions: Cloudflare, Fix-All & Monitoring', () => {
  let mongod;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  test('all 14 finding templates include cloudflare snippet', () => {
    const keys = Object.keys(fixes);
    expect(keys).toHaveLength(14);
    for (const k of keys) {
      expect(typeof fixes[k].snippets.cloudflare).toBe('string');
      expect(fixes[k].snippets.cloudflare.length).toBeGreaterThan(10);
    }
  });

  test('buildFixAll returns combined nginx, apache, cloudflare, and summary', () => {
    const out = buildFixAll([
      { id: 'CSP_MISSING', ...fixes.CSP_MISSING },
      { id: 'HSTS_MISSING', ...fixes.HSTS_MISSING }
    ]);
    expect(out.nginx).toContain('Content-Security-Policy');
    expect(out.apache).toContain('<IfModule mod_headers.c>');
    expect(out.cloudflare).toContain('Transform Rules');
    expect(out.cloudflare).toContain('Cloudflare Worker');
    expect(out.summary.findingCount).toBe(2);
  });

  test('computeRegression flags >=10 point score drop or worsened risk class', () => {
    const drop = computeRegression(80, 'low', 68, 'moderate');
    expect(drop.detected).toBe(true);
    expect(drop.scoreDelta).toBe(-12);

    const stable = computeRegression(72, 'moderate', 70, 'moderate');
    expect(stable.detected).toBe(false);

    const worseClass = computeRegression(52, 'moderate', 48, 'high');
    expect(worseClass.detected).toBe(true);
  });

  test('GET /api/scans/:id/fix-all and /api/monitors CRUD + finishMonitorRun work end-to-end', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Monitor User',
      email: 'monitor@headerguard.test',
      password: 'Password123!'
    });
    const token = reg.body.token;

    setCustomEnqueuer(async () => {});

    const createMon = await request(app)
      .post('/api/monitors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        url: 'https://example.com',
        frequency: 'daily',
        alertEmail: 'alerts@example.com',
        authorized: true
      });
    expect(createMon.status).toBe(201);
    const monitorId = createMon.body.monitor.id;

    // Run now creates & links scan
    const runRes = await request(app)
      .post(`/api/monitors/${monitorId}/run`)
      .set('Authorization', `Bearer ${token}`);
    expect(runRes.status).toBe(202);
    const scanId = runRes.body.scanId;

    // Simulate worker completion with high score, then regression
    await Scan.findByIdAndUpdate(scanId, {
      status: 'done',
      score: 90,
      riskClass: 'low',
      findings: [{ id: 'COOP_MISSING', ...fixes.COOP_MISSING }]
    });
    let scanDoc = await Scan.findById(scanId);
    await finishMonitorRun(scanDoc);

    let monDoc = await Monitor.findById(monitorId);
    expect(monDoc.lastScore).toBe(90);
    expect(monDoc.regression.detected).toBe(false);

    // Fix-all endpoint check
    const fixRes = await request(app)
      .get(`/api/scans/${scanId}/fix-all`)
      .set('Authorization', `Bearer ${token}`);
    expect(fixRes.status).toBe(200);
    expect(fixRes.body.cloudflare).toContain('Cross-Origin-Opener-Policy');

    // Second run with score drop >= 10 triggers regression
    await Scan.findByIdAndUpdate(scanId, { status: 'done', score: 60, riskClass: 'high' });
    scanDoc = await Scan.findById(scanId);
    await finishMonitorRun(scanDoc);

    monDoc = await Monitor.findById(monitorId);
    expect(monDoc.lastScore).toBe(60);
    expect(monDoc.regression.detected).toBe(true);

    // Pause and delete monitor
    const patchRes = await request(app)
      .patch(`/api/monitors/${monitorId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ active: false });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.monitor.active).toBe(false);

    const delRes = await request(app)
      .delete(`/api/monitors/${monitorId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
  });
});
