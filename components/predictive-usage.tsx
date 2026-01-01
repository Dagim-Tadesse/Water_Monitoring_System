"use client"

import { Card } from "@/components/ui/card"
import { TrendingUp, Clock, AlertCircle } from "lucide-react"

interface PredictiveUsageProps {
  currentUsage: number
  currentHour: number
}

export function PredictiveUsage({ currentUsage, currentHour }: PredictiveUsageProps) {
  // Calculate average usage per hour
  const hoursElapsed = currentHour || 1
  const averagePerHour = currentUsage / hoursElapsed

  // Predict total daily usage (assuming 24 hours)
  const predictedDailyUsage = averagePerHour * 24

  // Calculate remaining hours in the day
  const remainingHours = 24 - currentHour

  // Predict additional usage
  const predictedAdditionalUsage = averagePerHour * remainingHours

  // Determine status color
  const getStatusColor = () => {
    if (predictedDailyUsage > 150) return "text-red-600"
    if (predictedDailyUsage > 120) return "text-amber-600"
    return "text-green-600"
  }

  const getStatusMessage = () => {
    if (predictedDailyUsage > 150)
      return "High usage predicted. Consider reducing consumption to meet conservation goals."
    if (predictedDailyUsage > 120) return "Moderate usage predicted. You're slightly above the recommended daily usage."
    return "Good job! You're on track for efficient water usage today."
  }

  const getStatusIcon = () => {
    if (predictedDailyUsage > 150) return <AlertCircle className="h-5 w-5 text-red-600 animate-pulse" />
    if (predictedDailyUsage > 120) return <Clock className="h-5 w-5 text-amber-600" />
    return <TrendingUp className="h-5 w-5 text-green-600" />
  }

  return (
    <Card className="p-6 bg-white/80 backdrop-blur-sm border-cyan-200">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-5 w-5 text-cyan-600" />
        <h2 className="text-xl font-bold text-cyan-800">Predictive Usage</h2>
      </div>

      <div className="space-y-4">
        {/* Prediction Card */}
        <div className="p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg border border-cyan-200">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-sm font-medium text-cyan-700">Predicted Daily Usage</p>
              <p className={`text-3xl font-bold mt-1 ${getStatusColor()}`}>{predictedDailyUsage.toFixed(1)}L</p>
            </div>
            {getStatusIcon()}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>Based on usage patterns up to {currentHour}:00</span>
          </div>
        </div>

        {/* Status Message */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">{getStatusMessage()}</p>
        </div>

        {/* Breakdown */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Current usage</span>
            <span className="font-semibold text-cyan-800">{currentUsage.toFixed(1)}L</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Average per hour</span>
            <span className="font-semibold text-cyan-800">{averagePerHour.toFixed(2)}L/hr</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Predicted additional</span>
            <span className="font-semibold text-cyan-800">{predictedAdditionalUsage.toFixed(1)}L</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Remaining hours</span>
            <span className="font-semibold text-cyan-800">{remainingHours}hrs</span>
          </div>
        </div>

        {/* Recommendation */}
        <div className="pt-3 border-t border-cyan-200">
          <p className="text-xs font-medium text-cyan-700 mb-2">Recommendation</p>
          {predictedDailyUsage > 150 ? (
            <p className="text-xs text-muted-foreground">
              Reduce usage by {((predictedDailyUsage - 120) / remainingHours).toFixed(1)}L/hr over the next{" "}
              {remainingHours} hours to meet conservation target of 120L/day.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Maintain current usage patterns to stay within recommended daily limits.
            </p>
          )}
        </div>
      </div>
    </Card>
  )
}
