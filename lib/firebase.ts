// Firebase Configuration and Utilities
// This file prepares the structure for Firebase Realtime Database integration

// Non-failfast config to avoid crashing locally if envs are missing
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'YOUR_API_KEY',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'YOUR_AUTH_DOMAIN',
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || 'YOUR_DATABASE_URL',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'YOUR_STORAGE_BUCKET',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'YOUR_MESSAGING_SENDER_ID',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || 'YOUR_APP_ID',
}

import { initializeApp, getApps } from 'firebase/app'
import { getDatabase, ref, onValue, set } from 'firebase/database'

// Initialize Firebase (singleton pattern)
export const getFirebaseApp = () => {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig)
  }
  return getApps()[0]
}

export const database = getDatabase(getFirebaseApp())

// Helper function to subscribe to real-time sensor data
export const subscribeSensorData = (callback: (data: SensorData) => void) => {
  const sensorRef = ref(database, 'sensors/water-flow')
  return onValue(sensorRef, (snapshot) => {
    const data = snapshot.val()
    if (!data) return
    const payload: SensorData = {
      flowRate: Number(data.flowRate) || 0,
      totalUsage: Number(data.totalUsage) || 0,
      timestamp: Number(data.timestamp) || Date.now(),
      valveOpen: typeof data.valveOpen === 'boolean' ? data.valveOpen : undefined,
    }
    callback(payload)
  })
}

// Subscribe to usage history tree for chart aggregation
export type UsageHistorySnapshot = Record<string, Record<string, UsageSample>>

export interface UsageSample {
  flowRate: number
  totalUsage: number
  timestamp: number
}

export const subscribeUsageHistory = (callback: (data: UsageHistorySnapshot) => void) => {
  const usageRef = ref(database, 'usage')
  return onValue(usageRef, (snapshot) => {
    const data = snapshot.val() || {}
    callback(data as UsageHistorySnapshot)
  })
}

// Helper function to write valve control commands
export const setValveState = async (open: boolean) => {
  const valveRef = ref(database, 'actuators/valve')
  await set(valveRef, { open, timestamp: Date.now() })
}

// Helper function to log usage data with per-sample timestamp for charting
export const logUsageData = async (flowRate: number, totalUsage: number, timestamp?: number) => {
  const ts = timestamp ?? Date.now()
  const dateKey = new Date(ts).toISOString().split('T')[0]
  const usageRef = ref(database, `usage/${dateKey}/${ts}`)
  await set(usageRef, {
    flowRate,
    totalUsage,
    timestamp: ts,
  })
}


// Type definitions for sensor data
export interface SensorData {
  flowRate: number
  totalUsage: number
  timestamp: number
  valveOpen?: boolean
}

export interface ValveState {
  open: boolean
  timestamp: number
}

// Firebase Realtime Database structure:
// {
//   "sensors": {
//     "water-flow": {
//       "flowRate": 2.5,
//       "totalUsage": 45.3,
//       "timestamp": 1234567890
//     }
//   },
//   "actuators": {
//     "valve": {
//       "open": true,
//       "timestamp": 1234567890
//     }
//   },
//   "usage": {
//     "2024-01-15": {
//       "flowRate": 2.5,
//       "totalUsage": 120.5,
//       "timestamp": 1234567890
//     }
//   }
// }
