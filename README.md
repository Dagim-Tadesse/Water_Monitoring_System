# IoT Water Monitoring Dashboard

A Next.js + Firebase dashboard for real-time water flow monitoring, leak alerts, valve control, and historical reporting. Designed to pair with an ESP32 that publishes sensor data to Firebase Realtime Database (RTDB) and consumes valve commands.

## Tech Stack

- Next.js (App Router), TypeScript
- Tailwind CSS + shadcn/ui components
- Firebase Realtime Database (client SDK on the dashboard; ESP32 writes live data)
- Vercel Analytics (optional)
- XLSX (client-side Excel export)

## Features

- Live stats: flow rate, current usage, daily total, leak status
- Valve control: toggle valve open/close; auto-close when daily target exceeded (client-side)
- Alerts: dynamic leak/high-usage/peak-hour alerts
- Charts: day/week/month/year aggregates from RTDB `usage/<date>/<timestamp>`
- Tips & summaries: contextual water-saving tips and historical summary cards
- Reports: export current period or a chosen date to Excel
- Demo mode: local random data when Firebase not used

## Data Model (RTDB)

- `sensors/water-flow` (live): `{ flowRate, totalUsage, timestamp, valveOpen? }`
- `actuators/valve/open` (command): boolean; dashboard writes, ESP32 reads
- `usage/<YYYY-MM-DD>/<timestamp>` (history): `{ flowRate, totalUsage, timestamp }`
  - Used for charts and exports; one entry per reading.

## ESP32 Expectations

- Publishes to `sensors/water-flow` roughly every second with `flowRate`, `totalUsage`, `timestamp` (ms), and `valveOpen` if echoed.
- Reads `actuators/valve/open` and drives the relay. If your relay is active-low, write LOW for open and HIGH for closed.
- (Recommended) Also write each sample to `usage/<date>/<timestamp>`. If not, add the Cloud Function below.

## Optional: Cloud Function for History

If the ESP32 only writes live data, deploy a Firebase Cloud Function to mirror live state into `usage/` 24/7 (no browser needed):

```js
const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

exports.mirrorSensorToUsage = functions.database
  .ref("sensors/water-flow")
  .onWrite(async (change) => {
    const after = change.after.val();
    if (!after) return null;
    const { flowRate = 0, totalUsage = 0, timestamp = Date.now() } = after;
    const ts = Number(timestamp) || Date.now();
    const dateKey = new Date(ts).toISOString().split("T")[0];
    await admin
      .database()
      .ref(`usage/${dateKey}/${ts}`)
      .set({
        flowRate: Number(flowRate) || 0,
        totalUsage: Number(totalUsage) || 0,
        timestamp: ts,
      });
    return null;
  });
```

## Environment Variables

Set in `.env.local` (and in Vercel dashboard for production):

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_DATABASE_URL=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

## Local Development

```
pm install
npm run dev
```

Visit http://localhost:3000. Use the Live/Demo toggle in the header. Live mode requires the env vars above.

## Build

```
npm run build
npm run start
```

## Deployment (Vercel)

1. Push this project to GitHub/GitLab/Bitbucket.
2. In Vercel, create a new project from the repo; framework auto-detect is Next.js.
3. Add the env vars above in Vercel (Production). Redeploy after changes.
4. RTDB rules must allow reads (and writes if you keep client-side valve control/history writes).

## How the Dashboard Works

- Subscribes to `sensors/water-flow` for live metrics and leak detection.
- Writes valve commands to `actuators/valve/open` when toggled.
- (Currently) mirrors each reading to `usage/<date>/<timestamp>` on the client. For 24/7 logging, prefer ESP32 or Cloud Function writes and then disable the client mirroring.
- Aggregates history per day/week/month/year for charts and exports.
- Custom date export: pick any date; if per-sample data exists, exports deltas; if only a daily total exists, exports that total.

## Troubleshooting

- Live data not showing: verify env vars, RTDB rules, and that ESP32 is writing `sensors/water-flow`.
- History empty: ensure `usage/<date>` is being written (either by ESP32, Cloud Function, or the open dashboard). Consider moving mirroring off the client.
- Valve inverted: active-low relays need inverted writes on the ESP32.
- Exports zero/NaN: check `usage/<date>` values are numeric and keyed as `YYYY-MM-DD`.
