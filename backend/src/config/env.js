require('dotenv').config({ quiet: true });

const env = process.env.NODE_ENV || 'development';

module.exports = {
  env,
  port: Number(process.env.PORT) || 5000,
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  bcryptRounds: env === 'test' ? 4 : 10,
  adminEmail: process.env.ADMIN_EMAIL || 'admin@vehiclebook.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
  seedDemo: process.env.SEED_DEMO !== 'false',
};
