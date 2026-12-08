const INSECURE_SECRETS = new Set([
  'dev_only_jwt_secret_change_me_please_32chars',
  'dev_only_refresh_secret_change_me_32chars',
  'dev_jwt_secret_change_in_production_32chars',
  'dev_refresh_secret_change_in_prod_32chars',
  'change_me_to_a_long_random_secret_at_least_32_chars',
  'change_me_to_another_long_random_secret_32_chars'
]);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/headerguard',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  inlineWorker: process.env.INLINE_WORKER === 'true',
  jwtSecret: process.env.JWT_SECRET || 'dev_only_jwt_secret_change_me_please_32chars',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET || 'dev_only_refresh_secret_change_me_32chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  mlServiceUrl: process.env.ML_SERVICE_URL || 'http://localhost:8000',
  scanTimeoutMs: Number(process.env.SCAN_TIMEOUT_MS || 10000),
  maxRedirects: Number(process.env.MAX_REDIRECTS || 5),
  maxBodyBytes: Number(process.env.MAX_BODY_BYTES || 1048576),
  scanRatePerHost: Number(process.env.SCAN_RATE_PER_HOST || 1)
};

function validateProductionEnv({ requireJwt = true } = {}) {
  if (env.nodeEnv !== 'production') return;

  const missing = [];
  if (!process.env.MONGO_URI) missing.push('MONGO_URI');
  if (!env.inlineWorker && !process.env.REDIS_URL) missing.push('REDIS_URL');
  if (requireJwt) {
    if (!process.env.CLIENT_ORIGIN) missing.push('CLIENT_ORIGIN');
    if (!process.env.JWT_SECRET) missing.push('JWT_SECRET');
    if (!process.env.JWT_REFRESH_SECRET) missing.push('JWT_REFRESH_SECRET');
  }
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }

  if (requireJwt) {
    if (env.jwtSecret.length < 32 || INSECURE_SECRETS.has(env.jwtSecret)) {
      throw new Error('JWT_SECRET must be a unique secret of at least 32 characters in production');
    }
    if (env.jwtRefreshSecret.length < 32 || INSECURE_SECRETS.has(env.jwtRefreshSecret)) {
      throw new Error(
        'JWT_REFRESH_SECRET must be a unique secret of at least 32 characters in production'
      );
    }
    if (env.jwtSecret === env.jwtRefreshSecret) {
      throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different in production');
    }
  }
}

env.validateProductionEnv = validateProductionEnv;
module.exports = env;
