# Firebase Integration Setup Guide

This guide will help you connect your IoT Water Monitoring Dashboard to Firebase Realtime Database.

## Prerequisites

1. An ESP32 with YF-S201 flow sensor
2. A Firebase account (free tier works)
3. Basic knowledge of Arduino/ESP32 programming

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the setup wizard
3. Once created, click on "Realtime Database" in the left sidebar
4. Click "Create Database" and select your preferred location
5. Start in **test mode** for development (remember to add security rules later)

## Step 2: Get Firebase Configuration

1. In Firebase Console, click the gear icon → Project settings
2. Scroll down to "Your apps" section
3. Click the web icon (</>) to add a web app
4. Copy your Firebase configuration values
5. Create a `.env.local` file in your project root with:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_DATABASE_URL=your_database_url
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Step 3: Install Firebase SDK

Run this command in your project directory:

```bash
npm install firebase
```

## Step 4: Uncomment Firebase Code

In the following files, uncomment the Firebase-related code:

1. `lib/firebase.ts` - Uncomment the Firebase initialization and helper functions
2. `app/page.tsx` - Uncomment the Firebase subscription code in the useEffect

## Step 5: Configure ESP32

Your ESP32 should send data to Firebase in this structure:

```json
{
  "sensors": {
    "water-flow": {
      "flowRate": 2.5,
      "totalUsage": 45.3,
      "timestamp": 1234567890
    }
  }
}
```

Example ESP32 code snippet:

```cpp
#include <WiFi.h>
#include <FirebaseESP32.h>

#define FIREBASE_HOST "your-project.firebaseio.com"
#define FIREBASE_AUTH "your-database-secret"
#define WIFI_SSID "your-wifi-ssid"
#define WIFI_PASSWORD "your-wifi-password"

FirebaseData firebaseData;

void setup() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Firebase.begin(FIREBASE_HOST, FIREBASE_AUTH);
}

void loop() {
  float flowRate = readFlowSensor(); // Your sensor reading function
  float totalUsage = calculateUsage(); // Your calculation function
  
  Firebase.setFloat(firebaseData, "/sensors/water-flow/flowRate", flowRate);
  Firebase.setFloat(firebaseData, "/sensors/water-flow/totalUsage", totalUsage);
  Firebase.setInt(firebaseData, "/sensors/water-flow/timestamp", millis());
  
  delay(2000); // Update every 2 seconds
}
```

## Step 6: Test Connection

1. Upload code to your ESP32
2. Open your dashboard
3. Click "Demo Mode OFF" to switch to Live Mode
4. You should see "Firebase Ready" indicator
5. Data should update in real-time from your sensor

## Step 7: Add Security Rules

Once testing is complete, add Firebase security rules:

```json
{
  "rules": {
    "sensors": {
      ".read": true,
      ".write": "auth != null"
    },
    "actuators": {
      ".read": true,
      ".write": "auth != null"
    },
    "usage": {
      ".read": true,
      ".write": "auth != null"
    }
  }
}
```

## Troubleshooting

- **No data showing**: Check Firebase Console to verify data is being written
- **Connection errors**: Verify your environment variables are correct
- **ESP32 not connecting**: Check WiFi credentials and Firebase host URL
- **Permission denied**: Ensure Firebase rules allow read/write access

## Next Steps

- Implement Firebase Authentication for secure access
- Add historical data storage and analytics
- Set up Firebase Functions for automated alerts
- Create backup and data export functionality
