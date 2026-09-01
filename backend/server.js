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
// Routes: Seed Data (For Development/Testing)
// ============================================================================

app.post('/api/seed/shipments', async (req, res) => {
  if (!firebaseInitialized || !db) {
    return res.status(503).json({
      ok: false,
      error: 'Firebase not initialized.',
    });
  }

  try {
    const sampleShipments = [
      { trackingId: 'FX-MMUHPMYS-BRMR', product: 'Fashion Apparel', origin: 'Shanghai, China', destination: 'Los Angeles, USA', carrier: 'DB Schenker', mode: 'sea', status: 'at_port', riskScore: 57, eta: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), customer: 'Fashion Retail Co', estimatedDelay: 2 },
      { trackingId: 'MK-MMUHPRYS-66ED', product: 'Textile Materials', origin: 'Chennai, India', destination: 'Colombo, Sri Lanka', carrier: 'Kuehne+Nagel', mode: 'rail', status: 'out_for_delivery', riskScore: 56, eta: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), customer: 'Textile Mills Ltd', estimatedDelay: 1 },
      { trackingId: 'DH-MMUHPYR-SCJF', product: 'Auto Parts', origin: 'Busan, South Korea', destination: 'Vancouver, Canada', carrier: 'Kuehne+Nagel', mode: 'air', status: 'at_port', riskScore: 50, eta: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000), customer: 'Auto Components Inc', estimatedDelay: 0 },
      { trackingId: 'MK-MMUHPYRS-CY31', product: 'Medical Equipment', origin: 'Busan, South Korea', destination: 'Vancouver, Canada', carrier: 'Kuehne+Nagel', mode: 'air', status: 'delayed', riskScore: 49, eta: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000), customer: 'Medical Devices Corp', estimatedDelay: 3 },
      { trackingId: 'MK-MMUHPYRS-RBZ0', product: 'Solar Panels', origin: 'Busan, South Korea', destination: 'Vancouver, Canada', carrier: 'Hapag-Lloyd', mode: 'sea', status: 'in_transit', riskScore: 47, eta: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), customer: 'Green Energy Ltd', estimatedDelay: 0 },
      { trackingId: 'DH-MMUHPYB-QELZ', product: 'Construction Materials', origin: 'Tokyo, Japan', destination: 'Singapore', carrier: 'MSC', mode: 'sea', status: 'in_transit', riskScore: 44, eta: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), customer: 'BuildRight Corp', estimatedDelay: 0 },
      { trackingId: 'FX-MMUHPMYS-SFCZ', product: 'Electronics', origin: 'Shenzhen, China', destination: 'Dubai, UAE', carrier: 'Maersk', mode: 'sea', status: 'in_transit', riskScore: 52, eta: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), customer: 'TechHub ME', estimatedDelay: 1 },
      { trackingId: 'MK-MMUHPMYS-H8BD', product: 'Machinery Parts', origin: 'Hamburg, Germany', destination: 'Rotterdam, Netherlands', carrier: 'XPO Logistics', mode: 'road', status: 'in_transit', riskScore: 28, eta: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), customer: 'IndustrialPro GmbH', estimatedDelay: 0 },
      { trackingId: 'DH-MMUHPRYS-Z4MC', product: 'Chemicals', origin: 'Rotterdam, Netherlands', destination: 'Hamburg, Germany', carrier: 'DB Schenker', mode: 'road', status: 'delayed', riskScore: 68, eta: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), customer: 'ChemCorp EU', estimatedDelay: 8 },
      { trackingId: 'FX-MMUHPMYS-P2KL', product: 'Pharmaceuticals', origin: 'Basel, Switzerland', destination: 'Brussels, Belgium', carrier: 'Kuehne+Nagel', mode: 'road', status: 'out_for_delivery', riskScore: 35, eta: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), customer: 'PharmaCare EU', estimatedDelay: 0 },
      { trackingId: 'MK-MMUHPRYS-K7VN', product: 'Seafood', origin: 'Busan, South Korea', destination: 'Los Angeles, USA', carrier: 'Evergreen', mode: 'sea', status: 'in_transit', riskScore: 61, eta: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), customer: 'FreshSea Inc', estimatedDelay: 2 },
      { trackingId: 'DH-MMUHPYB-X9WQ', product: 'Automotive', origin: 'Stuttgart, Germany', destination: 'Milan, Italy', carrier: 'DB Schenker', mode: 'road', status: 'delivered', riskScore: 15, eta: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), customer: 'AutoSupply EU', estimatedDelay: 0 },
      { trackingId: 'FX-MMUHPMYS-M6RS', product: 'Apparel', origin: 'Ho Chi Minh, Vietnam', destination: 'New York, USA', carrier: 'CMA CGM', mode: 'sea', status: 'at_port', riskScore: 72, eta: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000), customer: 'FashionGlobal LLC', estimatedDelay: 5 },
      { trackingId: 'MK-MMUHPRYS-N3TU', product: 'Textiles', origin: 'Mumbai, India', destination: 'Dubai, UAE', carrier: 'Hapag-Lloyd', mode: 'sea', status: 'in_transit', riskScore: 45, eta: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000), customer: 'TextileWorld India', estimatedDelay: 0 },
      { trackingId: 'DH-MMUHPYR-Y5ZA', product: 'Machinery', origin: 'Milan, Italy', destination: 'Barcelona, Spain', carrier: 'Kuehne+Nagel', mode: 'road', status: 'in_transit', riskScore: 32, eta: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), customer: 'MachineWorld EU', estimatedDelay: 0 },
      { trackingId: 'FX-MMUHPMYS-B8CD', product: 'Consumer Goods', origin: 'Bangkok, Thailand', destination: 'Hong Kong', carrier: 'XPO Logistics', mode: 'road', status: 'in_transit', riskScore: 38, eta: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), customer: 'RetailAsia Corp', estimatedDelay: 0 },
      { trackingId: 'MK-MMUHPRYS-J2EF', product: 'Components', origin: 'Taipei, Taiwan', destination: 'Seoul, South Korea', carrier: 'Evergreen', mode: 'sea', status: 'in_transit', riskScore: 42, eta: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), customer: 'CompSupply Asia', estimatedDelay: 0 },
      { trackingId: 'DH-MMUHPYB-G4HI', product: 'Steel', origin: 'Pohang, South Korea', destination: 'Shanghai, China', carrier: 'Maersk', mode: 'sea', status: 'in_transit', riskScore: 33, eta: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), customer: 'SteelCorp Asia', estimatedDelay: 0 },
      { trackingId: 'FX-MMUHPMYS-L9JK', product: 'Aluminum', origin: 'Dubai, UAE', destination: 'Singapore', carrier: 'MSC', mode: 'sea', status: 'at_port', riskScore: 55, eta: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), customer: 'MetalTrade ME', estimatedDelay: 1 },
      { trackingId: 'MK-MMUHPRYS-Q6LM', product: 'Plastics', origin: 'Antwerp, Belgium', destination: 'Amsterdam, Netherlands', carrier: 'DB Schenker', mode: 'road', status: 'in_transit', riskScore: 26, eta: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), customer: 'PlasticTech EU', estimatedDelay: 0 },
      { trackingId: 'DH-MMUHPYB-R8NO', product: 'Packaging', origin: 'Frankfurt, Germany', destination: 'Paris, France', carrier: 'Kuehne+Nagel', mode: 'road', status: 'in_transit', riskScore: 31, eta: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), customer: 'PackCorp EU', estimatedDelay: 0 },
      { trackingId: 'FX-MMUHPMYS-S7PQ', product: 'Paper', origin: 'Stockholm, Sweden', destination: 'Oslo, Norway', carrier: 'XPO Logistics', mode: 'road', status: 'delivered', riskScore: 12, eta: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), customer: 'PaperMill Nordic', estimatedDelay: 0 },
      { trackingId: 'MK-MMUHPRYS-T9RS', product: 'Glass', origin: 'Venice, Italy', destination: 'Vienna, Austria', carrier: 'DB Schenker', mode: 'road', status: 'in_transit', riskScore: 40, eta: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), customer: 'GlassWorks EU', estimatedDelay: 0 },
      { trackingId: 'DH-MMUHPYR-U2TU', product: 'Ceramics', origin: 'Lisbon, Portugal', destination: 'Madrid, Spain', carrier: 'Hapag-Lloyd', mode: 'road', status: 'in_transit', riskScore: 29, eta: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), customer: 'CeramicPro EU', estimatedDelay: 0 },
      { trackingId: 'FX-MMUHPMYS-V6WX', product: 'Rubber', origin: 'Bangkok, Thailand', destination: 'Jakarta, Indonesia', carrier: 'Maersk', mode: 'sea', status: 'in_transit', riskScore: 48, eta: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), customer: 'RubberCorp SE Asia', estimatedDelay: 0 },
      { trackingId: 'MK-MMUHPRYS-W3YZ', product: 'Fabrics', origin: 'Dhaka, Bangladesh', destination: 'Mumbai, India', carrier: 'CMA CGM', mode: 'sea', status: 'in_transit', riskScore: 51, eta: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), customer: 'FabricTrade SA', estimatedDelay: 1 },
      { trackingId: 'DH-MMUHPYB-X7AB', product: 'Leather', origin: 'Kolkata, India', destination: 'Bangkok, Thailand', carrier: 'Evergreen', mode: 'sea', status: 'in_transit', riskScore: 46, eta: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), customer: 'LeatherCorp Global', estimatedDelay: 0 },
      { trackingId: 'FX-MMUHPMYS-Y4CD', product: 'Footwear', origin: 'HoChiMinh, Vietnam', destination: 'Bangkok, Thailand', carrier: 'DB Schenker', mode: 'road', status: 'delivered', riskScore: 18, eta: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), customer: 'ShoeMaker Vietnam', estimatedDelay: 0 },
      { trackingId: 'MK-MMUHPRYS-Z9EF', product: 'Jewelry', origin: 'Antwerp, Belgium', destination: 'London, UK', carrier: 'Kuehne+Nagel', mode: 'air', status: 'in_transit', riskScore: 36, eta: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), customer: 'JewelryHouse EU', estimatedDelay: 0 },
      { trackingId: 'DH-MMUHPYB-A5GH', product: 'Watches', origin: 'Geneva, Switzerland', destination: 'Tokyo, Japan', carrier: 'Maersk', mode: 'air', status: 'in_transit', riskScore: 53, eta: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), customer: 'Horlogerie Geneva', estimatedDelay: 0 },
      { trackingId: 'FX-MMUHPMYS-B8IJ', product: 'Perfume', origin: 'Paris, France', destination: 'Dubai, UAE', carrier: 'CMA CGM', mode: 'sea', status: 'at_port', riskScore: 59, eta: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000), customer: 'Fragrance Intl', estimatedDelay: 2 },
      { trackingId: 'MK-MMUHPRYS-C6KL', product: 'Cosmetics', origin: 'Barcelona, Spain', destination: 'Istanbul, Turkey', carrier: 'Hapag-Lloyd', mode: 'sea', status: 'in_transit', riskScore: 41, eta: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), customer: 'BeautyGlobal EU', estimatedDelay: 0 },
      { trackingId: 'DH-MMUHPYB-D7MN', product: 'Beverages', origin: 'Perth, Australia', destination: 'Singapore', carrier: 'Evergreen', mode: 'sea', status: 'in_transit', riskScore: 64, eta: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), customer: 'DrinkCorp APAC', estimatedDelay: 3 },
      { trackingId: 'FX-MMUHPMYS-E1OP', product: 'Dairy', origin: 'Auckland, New Zealand', destination: 'Singapore', carrier: 'MSC', mode: 'sea', status: 'in_transit', riskScore: 57, eta: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000), customer: 'DairyFresh NZ', estimatedDelay: 2 },
      { trackingId: 'MK-MMUHPRYS-F8QR', product: 'Meat', origin: 'Buenos Aires, Argentina', destination: 'São Paulo, Brazil', carrier: 'DB Schenker', mode: 'road', status: 'in_transit', riskScore: 71, eta: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), customer: 'MeatExport SA', estimatedDelay: 4 },
      { trackingId: 'DH-MMUHPYB-G9ST', product: 'Fruits', origin: 'Quito, Ecuador', destination: 'Miami, USA', carrier: 'Maersk', mode: 'sea', status: 'in_transit', riskScore: 66, eta: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000), customer: 'FruitExport Global', estimatedDelay: 3 },
      { trackingId: 'FX-MMUHPMYS-H2UV', product: 'Grains', origin: 'Calgary, Canada', destination: 'Vancouver, Canada', carrier: 'XPO Logistics', mode: 'road', status: 'delivered', riskScore: 22, eta: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), customer: 'GrainTrade Canada', estimatedDelay: 0 },
      { trackingId: 'MK-MMUHPRYS-I7WX', product: 'Coffee', origin: 'Medellín, Colombia', destination: 'New York, USA', carrier: 'CMA CGM', mode: 'sea', status: 'at_port', riskScore: 58, eta: new Date(Date.now() + 13 * 24 * 60 * 60 * 1000), customer: 'CoffeeImport USA', estimatedDelay: 2 },
      { trackingId: 'DH-MMUHPYB-J4YZ', product: 'Tea', origin: 'Colombo, Sri Lanka', destination: 'Singapore', carrier: 'Hapag-Lloyd', mode: 'sea', status: 'in_transit', riskScore: 39, eta: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), customer: 'TeaExport Global', estimatedDelay: 0 },
      { trackingId: 'FX-MMUHPMYS-K3AB', product: 'Spices', origin: 'Cochin, India', destination: 'Rotterdam, Netherlands', carrier: 'Evergreen', mode: 'sea', status: 'in_transit', riskScore: 43, eta: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), customer: 'SpiceTrade Global', estimatedDelay: 0 },
      { trackingId: 'MK-MMUHPRYS-L9CD', product: 'Sugar', origin: 'São Paulo, Brazil', destination: 'Hamburg, Germany', carrier: 'MSC', mode: 'sea', status: 'in_transit', riskScore: 50, eta: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000), customer: 'SugarTrade EU', estimatedDelay: 1 },
      { trackingId: 'DH-MMUHPYB-M6EF', product: 'Oil', origin: 'Lagos, Nigeria', destination: 'Rotterdam, Netherlands', carrier: 'CMA CGM', mode: 'sea', status: 'at_port', riskScore: 75, eta: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), customer: 'OilTrade Africa', estimatedDelay: 6 },
      { trackingId: 'FX-MMUHPMYS-N7GH', product: 'Gas', origin: 'Doha, Qatar', destination: 'Tokyo, Japan', carrier: 'Maersk', mode: 'sea', status: 'in_transit', riskScore: 54, eta: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000), customer: 'EnergyGlobal ME', estimatedDelay: 1 },
      { trackingId: 'MK-MMUHPRYS-O5IJ', product: 'Coal', origin: 'Newcastle, Australia', destination: 'Shanghai, China', carrier: 'Evergreen', mode: 'sea', status: 'in_transit', riskScore: 37, eta: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), customer: 'CoalTrade Asia', estimatedDelay: 0 },
      { trackingId: 'DH-MMUHPYB-P1KL', product: 'Iron Ore', origin: 'Rio de Janeiro, Brazil', destination: 'Shanghai, China', carrier: 'CMA CGM', mode: 'sea', status: 'at_port', riskScore: 69, eta: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000), customer: 'IronTrade Global', estimatedDelay: 4 },
    ];

    const batch = db.batch();
    for (const ship of sampleShipments) {
      const ref = db.collection('shipments').doc();
      batch.set(ref, {
        ...ship,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    await batch.commit();

    res.json({
      ok: true,
      message: `Seeded ${sampleShipments.length} shipments`,
    });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.post('/api/seed/alerts', async (req, res) => {
  if (!firebaseInitialized || !db) {
    return res.status(503).json({
      ok: false,
      error: 'Firebase not initialized.',
    });
  }

  try {
    const sampleAlerts = [
      { shipmentId: 'FX-MMUHPMYS-BRMR', trackingId: 'FX-MMUHPMYS-BRMR', type: 'sla_breach_imminent', severity: 'critical', status: 'active', title: 'SLA Breach Imminent', message: 'Shipment at risk of missing SLA deadline', carrier: 'DB Schenker', riskScore: 75 },
      { shipmentId: 'MK-MMUHPRYS-66ED', trackingId: 'MK-MMUHPRYS-66ED', type: 'delay_predicted', severity: 'high', status: 'active', title: 'Delay Predicted', message: 'Weather conditions may cause delivery delays', carrier: 'Kuehne+Nagel', riskScore: 65 },
      { shipmentId: 'DH-MMUHPYR-SCJF', trackingId: 'DH-MMUHPYR-SCJF', type: 'weather_warning', severity: 'medium', status: 'active', title: 'Weather Warning', message: 'Storm system approaching route corridor', carrier: 'Kuehne+Nagel', riskScore: 55 },
      { shipmentId: 'FX-MMUHPMYS-SFCZ', trackingId: 'FX-MMUHPMYS-SFCZ', type: 'route_alternative', severity: 'high', status: 'acknowledged', title: 'Alternative Route Suggested', message: 'Faster alternative route available', carrier: 'Maersk', riskScore: 62 },
      { shipmentId: 'DH-MMUHPRYS-Z4MC', trackingId: 'DH-MMUHPRYS-Z4MC', type: 'delay_predicted', severity: 'critical', status: 'active', title: 'Significant Delay Predicted', message: 'Road congestion may cause +8h delay', carrier: 'DB Schenker', riskScore: 78 },
      { shipmentId: 'MK-MMUHPRYS-H8BD', trackingId: 'MK-MMUHPRYS-H8BD', type: 'sla_breach_imminent', severity: 'high', status: 'resolved', title: 'SLA Risk - Resolved', message: 'Shipment back on schedule', carrier: 'XPO Logistics', riskScore: 38 },
      { shipmentId: 'FX-MMUHPMYS-M6RS', trackingId: 'FX-MMUHPMYS-M6RS', type: 'port_congestion', severity: 'high', status: 'active', title: 'Port Congestion Alert', message: 'Destination port experiencing delays', carrier: 'CMA CGM', riskScore: 72 },
      { shipmentId: 'DH-MMUHPYB-X9WQ', trackingId: 'DH-MMUHPYB-X9WQ', type: 'weather_warning', severity: 'low', status: 'resolved', title: 'Minor Weather Impact', message: 'Light rain expected, minimal impact', carrier: 'DB Schenker', riskScore: 18 },
      { shipmentId: 'MK-MMUHPRYS-K7VN', trackingId: 'MK-MMUHPRYS-K7VN', type: 'sla_breach_imminent', severity: 'medium', status: 'acknowledged', title: 'SLA Warning', message: 'Approaching delivery deadline', carrier: 'Evergreen', riskScore: 58 },
      { shipmentId: 'FX-MMUHPMYS-B8CD', trackingId: 'FX-MMUHPMYS-B8CD', type: 'route_alternative', severity: 'medium', status: 'active', title: 'Alternative Route Available', message: 'Cost-effective routing option found', carrier: 'XPO Logistics', riskScore: 45 },
      { shipmentId: 'DH-MMUHPYB-R8NO', trackingId: 'DH-MMUHPYB-R8NO', type: 'delay_predicted', severity: 'medium', status: 'active', title: 'Minor Delay Expected', message: 'Traffic may cause slight delay', carrier: 'Kuehne+Nagel', riskScore: 42 },
      { shipmentId: 'MK-MMUHPRYS-F8QR', trackingId: 'MK-MMUHPRYS-F8QR', type: 'temperature_warning', severity: 'critical', status: 'active', title: 'Temperature Control Alert', message: 'Refrigeration unit malfunction detected', carrier: 'DB Schenker', riskScore: 82 },
      { shipmentId: 'FX-MMUHPMYS-H2UV', trackingId: 'FX-MMUHPMYS-H2UV', type: 'weather_warning', severity: 'low', status: 'resolved', title: 'Weather Cleared', message: 'Conditions improved, shipment on track', carrier: 'XPO Logistics', riskScore: 15 },
      { shipmentId: 'DH-MMUHPYB-M6EF', trackingId: 'DH-MMUHPYB-M6EF', type: 'port_congestion', severity: 'critical', status: 'active', title: 'Major Port Backlog', message: 'Port at 95% capacity - significant delays expected', carrier: 'CMA CGM', riskScore: 80 },
      { shipmentId: 'MK-MMUHPRYS-W3YZ', trackingId: 'MK-MMUHPRYS-W3YZ', type: 'sla_breach_imminent', severity: 'high', status: 'active', title: 'Critical SLA Risk', message: 'Only 24h remaining to meet deadline', carrier: 'CMA CGM', riskScore: 73 },
      { shipmentId: 'FX-MMUHPMYS-V6WX', trackingId: 'FX-MMUHPMYS-V6WX', type: 'route_alternative', severity: 'low', status: 'active', title: 'Optimization Opportunity', message: 'More efficient route available', carrier: 'Maersk', riskScore: 32 },
    ];

    const batch = db.batch();
    for (const alert of sampleAlerts) {
      const ref = db.collection('alerts').doc();
      batch.set(ref, {
        ...alert,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    await batch.commit();

    res.json({
      ok: true,
      message: `Seeded ${sampleAlerts.length} alerts`,
    });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.post('/api/seed/routeRecommendations', async (req, res) => {
  if (!firebaseInitialized || !db) {
    return res.status(503).json({
      ok: false,
      error: 'Firebase not initialized.',
    });
  }

  try {
    const sampleRouteRecommendations = [
      { shipmentId: 'ship-001', trackingId: 'FX-MMUHPMYS-BRMR', status: 'active', mode: 'sea', origin: 'Shanghai, China', destination: 'Los Angeles, USA', currentRiskScore: 57, weatherRiskScore: 45, recommendedRoute: { name: 'Southern Pacific Route', recommendationReason: 'Avoids typhoon zone, 2 days faster', distance: 5200, eta: 'Sep 12, 2026' }, alternatives: [{ name: 'Northern Route', distance: 5800, eta: 'Sep 14, 2026' }], summary: 'Southern route recommended for reduced delay risk', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-002', trackingId: 'MK-MMUHPRYS-66ED', status: 'active', mode: 'rail', origin: 'Chennai, India', destination: 'Colombo, Sri Lanka', currentRiskScore: 56, weatherRiskScore: 50, recommendedRoute: { name: 'Direct Rail Route', recommendationReason: 'Fastest option despite weather', distance: 180, eta: 'Sep 6, 2026' }, alternatives: [{ name: 'Via Hyderabad', distance: 220, eta: 'Sep 7, 2026' }], summary: 'Direct route optimal despite weather conditions', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-003', trackingId: 'DH-MMUHPYR-SCJF', status: 'active', mode: 'air', origin: 'Busan, South Korea', destination: 'Vancouver, Canada', currentRiskScore: 50, weatherRiskScore: 35, recommendedRoute: { name: 'Direct Flight via Tokyo', recommendationReason: 'Minimizes customs delays', distance: 4800, eta: 'Sep 9, 2026' }, alternatives: [{ name: 'Via Anchorage', distance: 5100, eta: 'Sep 10, 2026' }], summary: 'Tokyo hub provides best cost-benefit', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-004', trackingId: 'FX-MMUHPMYS-SFCZ', status: 'active', mode: 'sea', origin: 'Shenzhen, China', destination: 'Dubai, UAE', currentRiskScore: 52, weatherRiskScore: 40, recommendedRoute: { name: 'Strait of Malacca Route', recommendationReason: 'Reduced piracy risk, established corridor', distance: 2900, eta: 'Sep 8, 2026' }, alternatives: [{ name: 'Via Sunda Strait', distance: 3200, eta: 'Sep 9, 2026' }], summary: 'Primary corridor recommended for safety', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-005', trackingId: 'DH-MMUHPRYS-Z4MC', status: 'active', mode: 'road', origin: 'Rotterdam, Netherlands', destination: 'Hamburg, Germany', currentRiskScore: 68, weatherRiskScore: 55, recommendedRoute: { name: 'A7 Route - Early Morning', recommendationReason: 'Avoids peak traffic hours', distance: 380, eta: 'Sep 4, 2026 09:00' }, alternatives: [{ name: 'A1 Route - Evening', distance: 420, eta: 'Sep 4, 2026 20:00' }], summary: 'Timing optimization reduces congestion', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-006', trackingId: 'MK-MMUHPRYS-K7VN', status: 'active', mode: 'sea', origin: 'Busan, South Korea', destination: 'Los Angeles, USA', currentRiskScore: 61, weatherRiskScore: 50, recommendedRoute: { name: 'Transpac Route via Hawaii', recommendationReason: 'Weather window closes in 48h', distance: 4650, eta: 'Sep 15, 2026' }, alternatives: [{ name: 'Great Circle Route', distance: 4500, eta: 'Sep 14, 2026' }], summary: 'Immediate departure on Transpac route advised', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-007', trackingId: 'FX-MMUHPMYS-M6RS', status: 'active', mode: 'sea', origin: 'Ho Chi Minh, Vietnam', destination: 'New York, USA', currentRiskScore: 72, weatherRiskScore: 60, recommendedRoute: { name: 'Suez Canal Route', recommendationReason: '3-4 days faster than Cape route', distance: 7200, eta: 'Sep 20, 2026' }, alternatives: [{ name: 'Cape of Good Hope Route', distance: 8900, eta: 'Sep 24, 2026' }], summary: 'Suez route best despite current congestion', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-008', trackingId: 'MK-MMUHPMYS-H8BD', status: 'active', mode: 'road', origin: 'Hamburg, Germany', destination: 'Rotterdam, Netherlands', currentRiskScore: 28, weatherRiskScore: 20, recommendedRoute: { name: 'Standard A4 Route', recommendationReason: 'Optimal conditions, no delays', distance: 350, eta: 'Sep 3, 2026 14:00' }, alternatives: [{ name: 'Scenic A29 Route', distance: 380, eta: 'Sep 3, 2026 15:30' }], summary: 'Standard route with best ETA', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-009', trackingId: 'FX-MMUHPMYS-P2KL', status: 'active', mode: 'road', origin: 'Basel, Switzerland', destination: 'Brussels, Belgium', currentRiskScore: 35, weatherRiskScore: 25, recommendedRoute: { name: 'A25 Direct Route', recommendationReason: 'Pharmaceutical corridor with climate control stops', distance: 410, eta: 'Sep 2, 2026 22:00' }, alternatives: [{ name: 'Via Luxembourg', distance: 450, eta: 'Sep 3, 2026 00:30' }], summary: 'Direct route maintains temperature integrity', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-010', trackingId: 'MK-MMUHPRYS-N3TU', status: 'active', mode: 'sea', origin: 'Mumbai, India', destination: 'Dubai, UAE', currentRiskScore: 45, weatherRiskScore: 35, recommendedRoute: { name: 'Direct Arabian Sea Route', recommendationReason: 'Clear weather window, established lane', distance: 1200, eta: 'Sep 8, 2026' }, alternatives: [{ name: 'Via Salalah', distance: 1450, eta: 'Sep 9, 2026' }], summary: 'Direct route recommended', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-011', trackingId: 'DH-MMUHPYR-Y5ZA', status: 'active', mode: 'road', origin: 'Milan, Italy', destination: 'Barcelona, Spain', currentRiskScore: 32, weatherRiskScore: 28, recommendedRoute: { name: 'A6-A8 Motorway', recommendationReason: 'Alpine crossing clear, optimal timing', distance: 620, eta: 'Sep 4, 2026 11:00' }, alternatives: [{ name: 'Via Provence', distance: 750, eta: 'Sep 4, 2026 14:30' }], summary: 'Direct Alpine route recommended', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-012', trackingId: 'FX-MMUHPMYS-B8CD', status: 'active', mode: 'road', origin: 'Bangkok, Thailand', destination: 'Hong Kong', currentRiskScore: 38, weatherRiskScore: 32, recommendedRoute: { name: 'AH2 Highway Route', recommendationReason: 'Best maintained corridor in region', distance: 920, eta: 'Sep 4, 2026' }, alternatives: [{ name: 'Via Laos Route', distance: 1100, eta: 'Sep 5, 2026' }], summary: 'AH2 corridor fastest and safest', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-013', trackingId: 'MK-MMUHPRYS-J2EF', status: 'active', mode: 'sea', origin: 'Taipei, Taiwan', destination: 'Seoul, South Korea', currentRiskScore: 42, weatherRiskScore: 38, recommendedRoute: { name: 'Taiwan Strait Route', recommendationReason: 'Shortest path, clear conditions', distance: 450, eta: 'Sep 3, 2026' }, alternatives: [{ name: 'Via Okinawa', distance: 620, eta: 'Sep 4, 2026' }], summary: 'Direct strait passage optimal', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-014', trackingId: 'DH-MMUHPYB-G4HI', status: 'active', mode: 'sea', origin: 'Pohang, South Korea', destination: 'Shanghai, China', currentRiskScore: 33, weatherRiskScore: 28, recommendedRoute: { name: 'Yellow Sea Direct Route', recommendationReason: 'Shipping lanes well-established', distance: 580, eta: 'Sep 5, 2026' }, alternatives: [{ name: 'Via Jeju Island', distance: 650, eta: 'Sep 6, 2026' }], summary: 'Direct Yellow Sea route recommended', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-015', trackingId: 'FX-MMUHPMYS-L9JK', status: 'active', mode: 'sea', origin: 'Dubai, UAE', destination: 'Singapore', currentRiskScore: 55, weatherRiskScore: 42, recommendedRoute: { name: 'Indian Ocean Route', recommendationReason: 'Clear lanes, reduced piracy zones', distance: 2100, eta: 'Sep 6, 2026' }, alternatives: [{ name: 'Via Muscat Detour', distance: 2300, eta: 'Sep 7, 2026' }], summary: 'Indian Ocean route safest option', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-016', trackingId: 'MK-MMUHPRYS-C6KL', status: 'active', mode: 'sea', origin: 'Barcelona, Spain', destination: 'Istanbul, Turkey', currentRiskScore: 41, weatherRiskScore: 35, recommendedRoute: { name: 'Mediterranean - Black Sea Route', recommendationReason: 'Established shipping corridor', distance: 1900, eta: 'Sep 6, 2026' }, alternatives: [{ name: 'Via Suez Alternative', distance: 4200, eta: 'Sep 10, 2026' }], summary: 'Direct Mediterranean route optimal', source: 'route-intelligence', generatedAt: new Date().toISOString() },
      { shipmentId: 'ship-017', trackingId: 'DH-MMUHPYB-D7MN', status: 'active', mode: 'sea', origin: 'Perth, Australia', destination: 'Singapore', currentRiskScore: 64, weatherRiskScore: 55, recommendedRoute: { name: 'Indian Ocean via Mauritius', recommendationReason: 'Avoids cyclone zone', distance: 3800, eta: 'Sep 16, 2026' }, alternatives: [{ name: 'Direct Route Risk High', distance: 3200, eta: 'Sep 15, 2026 [risky]' }], summary: 'Southern route recommended for safety', source: 'route-intelligence', generatedAt: new Date().toISOString() },
    ];

    const batch = db.batch();
    for (const rec of sampleRouteRecommendations) {
      const ref = db.collection('routeRecommendations').doc();
      batch.set(ref, {
        ...rec,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    await batch.commit();

    res.json({
      ok: true,
      message: `Seeded ${sampleRouteRecommendations.length} route recommendations`,
    });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ============================================================================
// Routes: Webhook (Full Implementation - Week 3)
// ============================================================================

const webhookSecret = env.WEBHOOK_SECRET || 'logisticflow-dev-secret-min-32-chars-here-!!';

app.post('/api/webhooks/shipments', async (req, res) => {
  if (!firebaseInitialized || !db) {
    return res.status(503).json({
      ok: false,
      error: 'Firebase not initialized. Configure service account credentials.',
    });
  }

  try {
    // Extract shipments from request body (flexible format)
    const shipments = Array.isArray(req.body?.shipments) ? req.body.shipments : 
                      Array.isArray(req.body) ? req.body : 
                      req.body?.shipment ? [req.body.shipment] : [];

    if (!shipments || shipments.length === 0) {
      return res.status(400).json({
        ok: false,
        error: 'Expected shipments array or object in request body'
      });
    }

    if (shipments.length > 5000) {
      return res.status(400).json({
        ok: false,
        error: 'Too many shipments (max 5000 per request)'
      });
    }

    // Validate and normalize shipments
    const normalized = shipments.map(ship => ({
      trackingId: String(ship.trackingId || '').trim(),
      status: ship.status || 'in_transit',
      carrier: ship.carrier || 'unknown',
      mode: (ship.mode || 'road').toLowerCase(),
      origin: ship.origin || 'Unknown',
      destination: ship.destination || 'Unknown',
      eta: ship.eta || null,
      departureDate: ship.departureDate || null,
      progress: Number(ship.progress) || 0,
      riskScore: Number(ship.riskScore) || 0,
      riskLevel: ship.riskLevel || 'low',
      isDelayed: Boolean(ship.isDelayed),
      delayHours: Number(ship.delayHours) || 0,
      product: ship.product || 'Unspecified goods',
      customer: ship.customer || 'Unknown customer',
      weather: ship.weather || null,
      traffic: ship.traffic || null,
      port: ship.port || null,
      route: ship.route || null,
      source: ship.source || 'webhook',
    })).filter(s => s.trackingId.length > 0);

    if (normalized.length === 0) {
      return res.status(400).json({
        ok: false,
        error: 'No valid shipments with trackingId found'
      });
    }

    // Write to Firestore in batches
    const now = admin.firestore.FieldValue.serverTimestamp();
    let written = 0;

    for (let i = 0; i < normalized.length; i += 400) {
      const batch = db.batch();
      const chunk = normalized.slice(i, i + 400);

      chunk.forEach(ship => {
        const ref = db.collection('shipments').doc();
        batch.set(ref, {
          ...ship,
          createdAt: now,
          updatedAt: now,
        });
      });

      await batch.commit();
      written += chunk.length;
    }

    console.log(`✅ Webhook: Ingested ${written} shipments`);
    res.json({
      ok: true,
      written,
      message: `Successfully ingested ${written} shipments`,
    });

  } catch (error) {
    console.error('❌ Webhook error:', error.message);
    res.status(500).json({
      ok: false,
      error: error.message || 'Failed to process webhook'
    });
  }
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
  console.log(`   GET  /api/health                    - Health check`);
  console.log(`   POST /api/seed/shipments            - Seed 45 sample shipments`);
  console.log(`   POST /api/seed/alerts               - Seed 16 sample alerts`);
  console.log(`   POST /api/seed/routeRecommendations - Seed 17 route recommendations`);
  console.log(`   POST /api/webhooks/shipments        - Webhook ingestion (Week 3)`);
  console.log(`   POST /api/auth/verify-token        - Token verification (Week 2+)`);
  console.log('');
  if (!firebaseInitialized) {
    console.log('⚠️  Firebase not configured. Set FIREBASE_SERVICE_ACCOUNT_PATH or credentials env var.');
  } else {
    console.log('✅ Firebase Admin initialized');
  }
  console.log('');
});

export default app;
