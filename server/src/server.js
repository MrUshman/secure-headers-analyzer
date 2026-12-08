const mongoose = require('mongoose');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const app = require('./app');

async function main() {
  env.validateProductionEnv({ requireJwt: true });
  await connectDB();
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
