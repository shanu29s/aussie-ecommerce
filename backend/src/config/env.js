import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '../..');
const envPath = path.join(backendRoot, '.env');

const DEFAULT_ENV = `NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=mysecretkey
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=sk_test_123
STRIPE_WEBHOOK_SECRET=whsec_test
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
CLOUDINARY_CLOUD_NAME=test
CLOUDINARY_API_KEY=test
CLOUDINARY_API_SECRET=test
`;

const PLACEHOLDER_VALUES = new Set([
  '',
  'your_jwt_secret_change_in_production',
  'sk_test_your_stripe_secret_key',
  'whsec_your_webhook_secret',
  'your_cloud_name',
  'your_api_key',
  'your_api_secret',
]);

/** Detect Atlas/local URIs pasted without MONGODB_URI= in .env */
const repairEnvFileIfNeeded = () => {
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf8');
  if (process.env.MONGODB_URI?.trim()) return;

  const lines = content.split('\n');
  const mongoLineIndex = lines.findIndex((line) => {
    const trimmed = line.trim();
    return (
      trimmed &&
      !trimmed.startsWith('#') &&
      !trimmed.includes('=') &&
      /^mongodb(\+srv)?:\/\//i.test(trimmed)
    );
  });

  if (mongoLineIndex === -1) return;

  const uri = lines[mongoLineIndex].trim();
  lines[mongoLineIndex] = `MONGODB_URI=${uri}`;
  fs.writeFileSync(envPath, lines.join('\n'), 'utf8');
  console.warn(
    `[env] Repaired .env: line "${uri.slice(0, 30)}..." was missing MONGODB_URI= prefix (fixed automatically)`
  );
};

const ensureEnvFile = () => {
  if (!fs.existsSync(envPath)) {
    fs.writeFileSync(envPath, DEFAULT_ENV, 'utf8');
    console.log(`[env] Created ${envPath} with development defaults`);
    return true;
  }
  return false;
};

const loadEnv = () => {
  const created = ensureEnvFile();

  // Load before any other config reads process.env
  const result = dotenv.config({ path: envPath, override: false });

  repairEnvFileIfNeeded();

  // Re-load after repair so MONGODB_URI is picked up
  if (!process.env.MONGODB_URI?.trim()) {
    dotenv.config({ path: envPath, override: true });
  }

  if (result.error && !created) {
    console.warn(`[env] Warning: could not load .env — ${result.error.message}`);
  } else if (!created) {
    console.log(`[env] Loaded ${envPath}`);
  }
};

loadEnv();

const isPlaceholder = (value) => PLACEHOLDER_VALUES.has(String(value ?? '').trim());

const pick = (key, devFallback) => {
  const raw = process.env[key];
  if (raw !== undefined && raw !== '' && !isPlaceholder(raw)) {
    return String(raw).trim();
  }
  if (isPlaceholder(raw)) {
    console.warn(`[env] Placeholder detected for ${key} — using fallback`);
  }
  return devFallback;
};

/**
 * MongoDB URI — always from process.env.MONGODB_URI after dotenv load.
 * Localhost fallback only in development when the variable is truly unset.
 */
const resolveMongoUri = () => {
  const fromEnv = process.env.MONGODB_URI?.trim();

  if (fromEnv) {
    return fromEnv;
  }

  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    console.error('[env] FATAL: MONGODB_URI is required in production');
    process.exit(1);
  }

  const fallback = 'mongodb://127.0.0.1:27017/ecommerce';
  console.warn(`[env] MONGODB_URI is not set — using development fallback: ${fallback}`);
  return fallback;
};

const maskMongoUri = (uri) => {
  try {
    return uri.replace(/\/\/([^@/]+)@/, '//***@');
  } catch {
    return '[invalid uri]';
  }
};

const stripeKey = pick('STRIPE_SECRET_KEY', 'sk_test_123');
const stripeWebhook = pick('STRIPE_WEBHOOK_SECRET', 'whsec_test');

const isValidStripeSecretKey = (key) =>
  typeof key === 'string' &&
  /^sk_(test|live)_[A-Za-z0-9]+$/.test(key) &&
  key.length >= 24 &&
  !isPlaceholder(key);

const cloudinaryName = pick('CLOUDINARY_CLOUD_NAME', 'test');
const cloudinaryKey = pick('CLOUDINARY_API_KEY', 'test');
const cloudinarySecret = pick('CLOUDINARY_API_SECRET', 'test');

const isCloudinaryConfigured = () =>
  [cloudinaryName, cloudinaryKey, cloudinarySecret].every(
    (v) => v && !isPlaceholder(v) && v !== 'test'
  );

const mongodbUri = resolveMongoUri();

// Keep process.env in sync for code that reads it directly
process.env.MONGODB_URI = mongodbUri;

const env = {
  nodeEnv: pick('NODE_ENV', 'development'),
  port: Number(pick('PORT', '5001')),
  isProduction: pick('NODE_ENV', 'development') === 'production',

  mongodbUri,

  jwtSecret: pick('JWT_SECRET', 'mysecretkey'),
  jwtExpire: pick('JWT_EXPIRE', '7d'),

  clientUrl: pick('CLIENT_URL', 'http://localhost:5173'),
  adminUrl: pick('ADMIN_URL', 'http://localhost:5174'),

  stripeSecretKey: stripeKey,
  stripeWebhookSecret: stripeWebhook,
  isStripeConfigured: isValidStripeSecretKey(stripeKey),

  cloudinary: {
    cloudName: cloudinaryName,
    apiKey: cloudinaryKey,
    apiSecret: cloudinarySecret,
  },
  isCloudinaryConfigured: isCloudinaryConfigured(),
};

const logConfigSummary = () => {
  const status = (ok) => (ok ? 'OK' : 'disabled (dev)');
  const isAtlas = mongodbUri.includes('mongodb.net');
  const isLocal = mongodbUri.includes('127.0.0.1') || mongodbUri.includes('localhost');

  console.log('[env] Configuration summary:');
  console.log(`  NODE_ENV: ${env.nodeEnv}`);
  console.log(`  PORT: ${env.port}`);
  console.log(`  MONGODB_URI (active): ${maskMongoUri(mongodbUri)}`);
  console.log(`  MongoDB target: ${isAtlas ? 'MongoDB Atlas' : isLocal ? 'local' : 'custom'}`);
  console.log(`  JWT: ${env.jwtSecret && !isPlaceholder(env.jwtSecret) ? 'OK' : 'using fallback'}`);
  console.log(`  Stripe payments: ${status(env.isStripeConfigured)}`);
  if (!env.isStripeConfigured) {
    console.log('  → Set STRIPE_SECRET_KEY (sk_test_...) to enable checkout & webhooks');
  }
  console.log(`  Cloudinary uploads: ${status(env.isCloudinaryConfigured)}`);
  if (!env.isCloudinaryConfigured) {
    console.log('  → Set CLOUDINARY_* credentials to enable image uploads');
  }

  if (env.isProduction) {
    if (!env.isStripeConfigured) console.warn('[env] WARNING: Stripe not configured in production');
    if (env.jwtSecret === 'mysecretkey') console.warn('[env] WARNING: JWT_SECRET must be changed in production');
    if (!env.isCloudinaryConfigured) console.warn('[env] WARNING: Cloudinary not configured in production');
  }
};

logConfigSummary();

export default env;
