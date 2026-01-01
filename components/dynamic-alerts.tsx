"use client"

import { Card } from "@/components/ui/card"
import { AlertCircle, Clock, Droplets, TrendingUp, Zap, ShieldAlert } from "lucide-react"

interface DynamicAlertsProps {
  totalUsage: number
  flowRate: number
  currentHour: number
  leakDetected: boolean
  valveOpen: boolean
}

export function DynamicAlerts({ totalUsage, flowRate, currentHour, leakDetected, valveOpen }: DynamicAlertsProps) {
  const alerts = []

  if (!valveOpen && flowRate > 0.1) {
    alerts.push({
      type: "error",
      icon: <ShieldAlert className="h-5 w-5" />,
      title: "Critical: Leak Detected with Valve Closed",
      message: `Water is flowing (${flowRate.toFixed(2)}L/min) despite the valve being closed. This indicates a serious leak in the system. Please inspect immediately!`,
      priority: 0,
    })
  }

  // High usage alert
  if (totalUsage > 150) {
    alerts.push({
      type: "error",
      icon: <TrendingUp className="h-5 w-5" />,
      title: "Excessive Usage Detected",
      message:
        "Your water usage today is significantly higher than recommended. Consider reducing washing time and checking for running taps.",
      priority: 1,
    })
  } else if (totalUsage > 120) {
    alerts.push({
      type: "warning",
      icon: <TrendingUp className="h-5 w-5" />,
      title: "High Usage Detected",
      message:
        "You're approaching the daily recommended limit. Try to reduce usage where possible to stay within conservation goals.",
      priority: 2,
    })
  }

  if (leakDetected && valveOpen && flowRate > 3.5) {
    alerts.push({
      type: "error",
      icon: <Droplets className="h-5 w-5" />,
      title: "Potential Leak Detected",
      message: `Unusually high flow rate detected (${flowRate.toFixed(2)}L/min). Please check for leaks or running taps immediately.`,
      priority: 1,
    })
  }

  // Peak hour usage alert
  if (currentHour >= 6 && currentHour <= 9 && flowRate > 2 && valveOpen) {
    alerts.push({
      type: "info",
      icon: <Clock className="h-5 w-5" />,
      title: "Peak Hour Usage",
      message:
        "You're using water during peak morning hours. Consider shifting non-essential water use to off-peak times to help reduce overall demand.",
      priority: 3,
    })
  }

  // Evening usage reminder
  if (currentHour >= 18 && currentHour <= 21 && flowRate > 2.5 && valveOpen) {
    alerts.push({
      type: "info",
      icon: <Clock className="h-5 w-5" />,
      title: "Evening Peak Usage",
      message:
        "High water usage during evening hours. Consider batching laundry and dishes to reduce overall consumption.",
      priority: 3,
    })
  }

  // Good behavior recognition
  if (totalUsage < 100 && currentHour >= 12) {
    alerts.push({
      type: "success",
      icon: <Zap className="h-5 w-5" />,
      title: "Excellent Conservation",
      message: "Great job! You're using significantly less water than the average household. Keep up the good work!",
      priority: 4,
    })
  }

  // Rapid usage increase
  const averagePerHour = totalUsage / (currentHour || 1)
  if (flowRate > averagePerHour * 3 && flowRate > 2 && valveOpen) {
    alerts.push({
      type: "warning",
      icon: <AlertCircle className="h-5 w-5" />,
      title: "Sudden Usage Spike",
      message: "Detected a sudden increase in water usage. Please verify this is expected activity.",
      priority: 2,
    })
  }

  // Sort alerts by priority
  const sortedAlerts = alerts.sort((a, b) => a.priority - b.priority)

  if (sortedAlerts.length === 0) {
    return null
  }

  const getAlertStyles = (type: string) => {
    switch (type) {
      case "error":
        return "bg-red-50 border-red-300 text-red-900"
      case "warning":
        return "bg-amber-50 border-amber-300 text-amber-900"
      case "info":
        return "bg-blue-50 border-blue-300 text-blue-900"
      case "success":
        return "bg-green-50 border-green-300 text-green-900"
      default:
        return "bg-gray-50 border-gray-300 text-gray-900"
    }
  }

  const getIconColor = (type: string) => {
    switch (type) {
      case "error":
        return "text-red-600"
      case "warning":
        return "text-amber-600"
      case "info":
        return "text-blue-600"
      case "success":
        return "text-green-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <div className="space-y-4">
      {sortedAlerts.map((alert, index) => (
        <Card key={index} className={`p-4 border ${getAlertStyles(alert.type)}`}>
          <div className="flex items-start gap-3">
            <div className={`${getIconColor(alert.type)} ${alert.type === "error" ? "animate-pulse" : ""}`}>
              {alert.icon}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sm mb-1">{alert.title}</h3>
              <p className="text-xs opacity-90">{alert.message}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
