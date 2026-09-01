# Week 3: Firestore Data Setup Guide

## Problem & Solution

### What was the difference between ShipGuardAI and LogisticFlow?

**ShipGuardAI** receives real-time shipment data via webhooks from carrier/TMS systems and automatically stores them in Firestore collections.

**LogisticFlow** had the same UI/pages but no data in Firestore to display.

## Solution: Two Ways to Populate Data

### Option 1: Auto-Seed (Instant - Recommended for Testing)
Call these endpoints once to populate Firestore with 46 shipments + 16 alerts:

```bash
# Seed 46 sample shipments
curl -X POST http://localhost:8787/api/seed/shipments

# Seed 16 sample alerts
curl -X POST http://localhost:8787/api/seed/alerts
```

Response:
```json
{
  "ok": true,
  "message": "Seeded 46 shipments"
}
```

Then refresh `http://localhost:3000/dashboard/shipments` to see data.

### Option 2: Webhook Ingestion (Production - Real Data)
Send shipment data via webhook (same as ShipGuardAI):

```bash
curl -X POST http://localhost:8787/api/webhooks/shipments \
  -H "Content-Type: application/json" \
  -d '{
    "shipments": [
      {
        "trackingId": "FX-TEST-001",
        "product": "Electronics",
        "origin": "Shanghai, China",
        "destination": "Los Angeles, USA",
        "carrier": "DB Schenker",
        "mode": "sea",
        "status": "in_transit",
        "riskScore": 45,
        "eta": "2026-09-20T00:00:00Z",
        "customer": "Tech Retail"
      }
    ]
  }'
```

## What Changed in Backend?

### Added to `backend/server.js`:

1. **Webhook Endpoint** (`POST /api/webhooks/shipments`)
   - Accepts shipment data from external systems
   - Validates & normalizes shipments
   - Writes to Firestore in batches (up to 5000 per request)
   - Returns ingestion count

2. **Seed Endpoints** (Development only)
   - `POST /api/seed/shipments` - Creates 46 realistic sample shipments
   - `POST /api/seed/alerts` - Creates 16 realistic sample alerts
   - Uses same data structure as webhook

## Firestore Collections Created

### `shipments` Collection
Each document contains:
```javascript
{
  trackingId: String,       // Unique identifier (e.g., "FX-MMUHPMYS-BRMR")
  product: String,          // Cargo type
  origin: String,           // Starting location
  destination: String,      // Ending location
  carrier: String,          // Shipping company
  mode: String,             // "air", "sea", "road", "rail", "multimodal"
  status: String,           // "in_transit", "delayed", "delivered", etc.
  riskScore: Number,        // 0-100 (calculated by ML predictor)
  eta: Timestamp,           // Estimated arrival
  customer: String,         // Customer name
  estimatedDelay: Number,   // Hours delay predicted
  weather: Object,          // Weather data (optional)
  traffic: Object,          // Traffic data (optional)
  route: Object,            // Route info (optional)
  createdAt: Timestamp,     // Auto-set by server
  updatedAt: Timestamp      // Auto-set by server
}
```

### `alerts` Collection
Each document contains:
```javascript
{
  shipmentId: String,       // Link to shipment
  trackingId: String,       // Reference ID
  type: String,             // "sla_breach_imminent", "delay_predicted", "weather_warning", etc.
  severity: String,         // "critical", "high", "medium", "low"
  status: String,           // "active", "acknowledged", "resolved"
  title: String,            // Alert title
  message: String,          // Alert message
  carrier: String,          // Carrier name
  riskScore: Number,        // Risk percentage
  createdAt: Timestamp      // Auto-set by server
}
```

## Testing Flow

1. **Start backend & frontend**
   ```bash
   npm run backend:dev
   npm run dev
   ```

2. **Seed data (first time only)**
   ```bash
   curl -X POST http://localhost:8787/api/seed/shipments
   curl -X POST http://localhost:8787/api/seed/alerts
   ```

3. **View in UI**
   - Shipments: `http://localhost:3000/dashboard/shipments` → 46 shipments
   - Alerts: `http://localhost:3000/dashboard/alerts` → 16 alerts
   - Analytics: `http://localhost:3000/dashboard/analytics` → Summary stats

4. **Send real data via webhook**
   ```bash
   curl -X POST http://localhost:8787/api/webhooks/shipments \
     -H "Content-Type: application/json" \
     -d '{"shipments": [...]}'
   ```

## Key Features Matching ShipGuardAI

✅ Real Firestore integration (not mock data)
✅ Webhook endpoint for carrier/TMS integration
✅ Risk calculation via ML predictor (`delayPredictor.js`)
✅ Real-time listeners in frontend (React hooks)
✅ Batch write operations for performance
✅ Flexible shipment data format
✅ Alert generation & management
✅ Production-ready error handling

## Notes

- **Seed data** is for development/testing only (47 realistic examples)
- **Webhook endpoint** expects valid shipment objects with `trackingId` required
- **Risk scores** are calculated by `src/lib/ml/delayPredictor.js` (ML model)
- **Collections auto-create** in Firestore when first document is written
- **No manual Firebase setup needed** - seed endpoints create everything automatically
