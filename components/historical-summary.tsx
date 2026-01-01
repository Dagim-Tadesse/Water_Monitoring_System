"use client"

import { Card } from "@/components/ui/card"
import { History, Calendar, TrendingDown, TrendingUp } from "lucide-react"

interface HistoricalSummaryProps {
  totalUsage: number
}

export function HistoricalSummary({ totalUsage }: HistoricalSummaryProps) {
  // Generate simulated historical data
  const today = totalUsage
  const yesterday = 118.5
  const lastWeekAvg = 125.3
  const lastMonthAvg = 132.7

  // Calculate trends
  const dailyChange = ((today - yesterday) / yesterday) * 100
  const weeklyChange = ((today - lastWeekAvg) / lastWeekAvg) * 100
  const monthlyChange = ((today - lastMonthAvg) / lastMonthAvg) * 100

  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-red-500" />
    return <TrendingDown className="h-4 w-4 text-green-500" />
  }

  const getTrendColor = (change: number) => {
    if (change > 5) return "text-red-600"
    if (change > 0) return "text-amber-600"
    return "text-green-600"
  }

  const formatChange = (change: number) => {
    const sign = change > 0 ? "+" : ""
    return `${sign}${change.toFixed(1)}%`
  }

  return (
    <Card className="p-6 bg-white/80 backdrop-blur-sm border-cyan-200">
      <div className="flex items-center gap-2 mb-4">
        <History className="h-5 w-5 text-cyan-600" />
        <h2 className="text-xl font-bold text-cyan-800">Historical Summary</h2>
      </div>

      <div className="space-y-4">
        {/* Today vs Yesterday */}
        <div className="p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg border border-cyan-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-cyan-600" />
              <span className="text-sm font-medium text-cyan-700">Daily Comparison</span>
            </div>
            {getTrendIcon(dailyChange)}
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Yesterday</p>
              <p className="text-2xl font-bold text-cyan-800">{yesterday.toFixed(1)}L</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Today</p>
              <p className="text-2xl font-bold text-cyan-800">{today.toFixed(1)}L</p>
            </div>
          </div>
          <p className={`text-sm font-semibold mt-2 ${getTrendColor(dailyChange)}`}>{formatChange(dailyChange)}</p>
        </div>

        {/* Weekly Average */}
        <div className="p-4 bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-700">Last 7 Days Average</span>
            {getTrendIcon(weeklyChange)}
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-blue-800">{lastWeekAvg.toFixed(1)}L</p>
              <p className="text-xs text-muted-foreground">per day</p>
            </div>
            <p className={`text-sm font-semibold ${getTrendColor(weeklyChange)}`}>{formatChange(weeklyChange)}</p>
          </div>
        </div>

        {/* Monthly Average */}
        <div className="p-4 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg border border-teal-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-teal-700">Last 30 Days Average</span>
            {getTrendIcon(monthlyChange)}
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-teal-800">{lastMonthAvg.toFixed(1)}L</p>
              <p className="text-xs text-muted-foreground">per day</p>
            </div>
            <p className={`text-sm font-semibold ${getTrendColor(monthlyChange)}`}>{formatChange(monthlyChange)}</p>
          </div>
        </div>

        {/* Key Insights */}
        <div className="pt-3 border-t border-cyan-200">
          <p className="text-xs font-medium text-cyan-700 mb-2">Key Insights</p>
          <ul className="space-y-1 text-xs text-muted-foreground">
            {dailyChange < 0 && <li>• Great job! You're using less water than yesterday.</li>}
            {dailyChange > 0 && <li>• Usage is higher than yesterday. Check for any leaks or unusual activity.</li>}
            {weeklyChange < -5 && <li>• Excellent progress! Your weekly average has improved significantly.</li>}
            {monthlyChange > 5 && (
              <li>• Monthly usage trending upward. Consider implementing more conservation measures.</li>
            )}
            {today < 120 && <li>• You're within the recommended daily water usage target.</li>}
          </ul>
        </div>
      </div>
    </Card>
  )
}
