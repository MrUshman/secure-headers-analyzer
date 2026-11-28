const env = require('./config/env');
const { connectDB } = require('./config/db');
const app = require('./app');

async function main() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`[api] HeaderGuard API listening on port ${env.port}`);
  });
}

main().catch((err) => {
  console.error('[api] Fatal startup error:', err);
  process.exit(1);
});
