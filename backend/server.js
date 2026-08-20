import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import admin from 'firebase-admin';

// ============================================================================
// Environment & Configuration
// ============================================================================

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, 'utf8');
  const env = {};

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }

  return env;
}

const serverDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(serverDir, '..');
const envFiles = [
  path.resolve(projectRoot, '.env'),
  path.resolve(serverDir, '.env'),
];

const fileEnv = envFiles.reduce((acc, envPath) => ({
  ...acc,
  ...parseEnvFile(envPath),
}), {});

const env = {
  ...fileEnv,
  ...process.env,
};

const PORT = Number(env.PORT) || 8787;
const NODE_ENV = env.NODE_ENV || 'development';
const ALLOWED_ORIGINS = (env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

// ============================================================================
// Firebase Admin Initialization
// ============================================================================

function getServiceAccount() {
  // Only use environment variable - SECURE and SIMPLE
  const serviceAccountJson = env.FIREBASE_SERVICE_ACCOUNT_JSON;
  
  if (!serviceAccountJson) {
    return null;
  }
  
  try {
    return JSON.parse(serviceAccountJson);
  } catch (err) {
    console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON:', err.message);
    return null;
  }
}

let db = null;
let firebaseInitialized = false;

try {
  const serviceAccount = getServiceAccount();
  if (!serviceAccount) {
    throw new Error('Firebase service account credentials not found');
  }

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  db = admin.firestore();
  firebaseInitialized = true;
  console.log('✅ Firebase Admin initialized successfully');
} catch (error) {
  console.error('❌ Firebase initialization error:', error.message);
  console.warn('⚠️  Backend will run without Firestore. Configure Firebase before using webhooks.');
}

// ============================================================================
// Express Setup
// ============================================================================

const app = express();
app.set('trust proxy', 1);

// Middleware
app.use(helmet());
app.use(morgan('tiny'));
app.use(
  cors({
    origin: ALLOWED_ORIGINS,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ============================================================================
// Middleware: Error Handler
// ============================================================================

app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(err.status || 500).json({
    ok: false,
    error: NODE_ENV === 'development' ? err.message : 'Internal server error',
  });
});

// ============================================================================
// Routes: Health & Status
// ============================================================================

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    integrations: {
      firebase: firebaseInitialized,
      firestore: firebaseInitialized && db ? true : false,
    },
  });
});

// ============================================================================
// Routes: Webhook (Placeholder for Week 3)
// ============================================================================

app.post('/api/webhooks/shipments', (req, res) => {
  // Week 1: Accept webhooks but don't process yet
  // Week 3: Full implementation with Firestore writes
  
  if (!firebaseInitialized) {
    return res.status(503).json({
      ok: false,
      error: 'Firebase not initialized. Configure service account credentials.',
    });
  }

  res.json({
    ok: true,
    message: 'Webhook endpoint active. Full processing coming in Week 3.',
    written: 0,
  });
});

// ============================================================================
// Routes: Auth (Placeholder - Firebase handles auth on frontend)
// ============================================================================

app.post('/api/auth/verify-token', (req, res) => {
  // Week 2+: Token verification for protected endpoints
  // For now, just return OK
  res.json({
    ok: true,
    message: 'Token verification endpoint ready (Week 2+)',
  });
});

// ============================================================================
// 404 Handler
// ============================================================================

app.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: 'Endpoint not found',
    path: req.path,
  });
});

// ============================================================================
// Server Startup
// ============================================================================

app.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════╗');
  console.log('║   LogisticFlow Backend - Week 1        ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('');
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📍 Environment: ${NODE_ENV}`);
  console.log(`🔗 CORS Origins: ${ALLOWED_ORIGINS.join(', ')}`);
  console.log('');
  console.log('📡 Available Endpoints:');
  console.log(`   GET  /api/health                 - Health check`);
  console.log(`   POST /api/webhooks/shipments     - Webhook ingestion (Week 3)`);
  console.log(`   POST /api/auth/verify-token     - Token verification (Week 2+)`);
  console.log('');
  if (!firebaseInitialized) {
    console.log('⚠️  Firebase not configured. Set FIREBASE_SERVICE_ACCOUNT_PATH or credentials env var.');
  } else {
    console.log('✅ Firebase Admin initialized');
  }
  console.log('');
});

export default app;
