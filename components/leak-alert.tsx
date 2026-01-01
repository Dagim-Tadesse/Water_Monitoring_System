"use client"

import { Card } from "@/components/ui/card"
import { AlertTriangle } from "lucide-react"

export function LeakAlert() {
  return (
    <Card className="p-4 bg-gradient-to-r from-red-50 to-orange-50 border-red-300 mb-6 animate-pulse-slow">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-red-500 p-2">
          <AlertTriangle className="h-6 w-6 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-red-900">⚠ Possible Leak Detected!</h3>
          <p className="text-sm text-red-800 mt-1">
            Abnormal water flow detected. Flow rate exceeds 3.5 L/min. Please check your water system for leaks or
            unusual consumption patterns.
          </p>
        </div>
      </div>
    </Card>
  )
}
