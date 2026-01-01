// Simple one-off write to Firebase Realtime Database via REST (ESP32-like)
// Run with: node scripts/write-once.js

const DB_URL = "https://iot-water-monitoring-sys-540da-default-rtdb.firebaseio.com"
const path = "sensors/water-flow" // adjust if needed

const payload = {
  flowRate: 1.23,
  totalUsage: 45.6,
  timestamp: Date.now(),
}

async function main() {
  const res = await fetch(`${DB_URL}/${path}.json`, {
    method: "PUT", // use POST to create a new child instead
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    console.error("Failed:", res.status, await res.text())
    process.exit(1)
  }

  console.log("Wrote data:", await res.json())
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
