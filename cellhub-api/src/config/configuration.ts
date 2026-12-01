export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  database: {
    url: process.env.DATABASE_URL,
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  security: {
    sessionSecret: process.env.SESSION_SECRET || 'cellhub_session_master_secret_32bytes_long!',
    csrfSecret: process.env.CSRF_SECRET || 'cellhub_csrf_master_secret_32bytes_long!',
    mfaEncryptionKey: process.env.MFA_ENCRYPTION_KEY || 'cellhub_mfa_encryption_key_32bytes!',
    sessionIdleTimeoutMinutes: parseInt(process.env.SESSION_IDLE_TIMEOUT_MINUTES || '30', 10),
    sessionAbsoluteLifetimeDays: parseInt(process.env.SESSION_ABSOLUTE_LIFETIME_DAYS || '7', 10),
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  },
  storage: {
    endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
    bucket: process.env.S3_BUCKET || 'cellhub-media',
    accessKey: process.env.S3_ACCESS_KEY || 'cellhub-access',
    secretKey: process.env.S3_SECRET_KEY || 'cellhub-secret',
    region: process.env.S3_REGION || 'us-east-1',
  },
  ai: {
    groqApiKey: process.env.GROQ_API_KEY || '',
    model: process.env.AI_MODEL || 'openai/gpt-oss-120b',
  },
});
