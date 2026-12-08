const mongoose = require('mongoose');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const app = require('./app');
const { setCustomEnqueuer } = require('./queue/scanQueue');
const { processScanJob } = require('./queue/worker');
const { ensureAdminFromEnv } = require('./scripts/seedAdmin');

async function main() {
  env.validateProductionEnv({ requireJwt: true });
  await connectDB();

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    await ensureAdminFromEnv({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      name: process.env.ADMIN_NAME
    });
  }

  if (env.inlineWorker) {
    setCustomEnqueuer((scanId) => {
      setImmediate(() => {
        processScanJob(scanId).catch((err) => {
          console.error(`[inline-worker] Scan ${scanId} error:`, err.message);
        });
      });
      return Promise.resolve({ id: String(scanId) });
    });
    console.log('[api] Inline scan worker enabled (Redis/BullMQ bypassed)');
  }

  const server = app.listen(env.port, () => {
    console.log(`[api] HeaderGuard API listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = (signal) => {
    console.log(`[api] Received ${signal}, shutting down cleanly...`);
    server.close(async () => {
      await mongoose.disconnect().catch(() => {});
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((err) => {
  console.error('[api] Fatal startup error:', err);
  process.exit(1);
});
