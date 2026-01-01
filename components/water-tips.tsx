"use client"

import { Card } from "@/components/ui/card"
import { Lightbulb, Leaf } from "lucide-react"

interface WaterTipsProps {
  totalUsage: number
  currentHour: number
}

export function WaterTips({ totalUsage, currentHour }: WaterTipsProps) {
  const getContextualTips = () => {
    const morningTips = [
      "Take 5-minute showers instead of 10 to save 40 liters",
      "Turn off tap while brushing teeth to save 6 liters per session",
      "Use a cup of water for rinsing instead of running tap",
      "Check for dripping faucets - they can waste 15L per day",
    ]

    const afternoonTips = [
      "Only run dishwasher when completely full to maximize efficiency",
      "Use a broom instead of hose to clean outdoor areas",
      "Water plants early morning or evening to reduce evaporation",
      "Reuse cooking water for watering plants",
    ]

    const eveningTips = [
      "Run washing machine with full loads only",
      "Reduce shower time during peak hours",
      "Collect cold water while waiting for hot water",
      "Use leftover drinking water for plants",
    ]

    const highUsageTips = [
      "Check all taps and toilets for leaks immediately",
      "Reduce shower time by 2-3 minutes",
      "Avoid running water continuously while washing dishes",
      "Consider installing water-efficient fixtures",
    ]

    if (totalUsage > 120) {
      return highUsageTips
    } else if (currentHour >= 6 && currentHour < 12) {
      return morningTips
    } else if (currentHour >= 12 && currentHour < 18) {
      return afternoonTips
    } else {
      return eveningTips
    }
  }

  const tips = getContextualTips()
  const highUsage = totalUsage > 120

  return (
    <Card className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
      <div className="flex items-center gap-2 mb-4">
        <div className="rounded-full bg-emerald-500 p-2">
          <Lightbulb className="h-5 w-5 text-white" />
        </div>
        <h2 className="text-lg font-bold text-emerald-800">
          {highUsage ? "Priority Conservation Tips" : "Water Saving Tips"}
        </h2>
      </div>

      {highUsage && (
        <div className="bg-amber-100 border border-amber-300 rounded-lg p-3 mb-4">
          <div className="flex items-start gap-2">
            <Leaf className="h-5 w-5 text-amber-700 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-900 text-sm">High Usage Alert</p>
              <p className="text-amber-800 text-xs mt-1">
                Your usage is {((totalUsage / 120) * 100).toFixed(0)}% of recommended daily limit. Follow these priority
                tips to reduce consumption.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {tips.map((tip, index) => (
          <div key={index} className="flex items-start gap-3 text-sm">
            <div className="rounded-full bg-emerald-500 w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs font-bold">{index + 1}</span>
            </div>
            <p className="text-emerald-900">{tip}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-emerald-200">
        <p className="text-xs text-emerald-700 text-center">Every drop counts towards a sustainable future</p>
      </div>
    </Card>
  )
}
