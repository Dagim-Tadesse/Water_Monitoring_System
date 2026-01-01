"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface UsageChartProps {
  data: { time: string; value: number }[]
  onTimePeriodChange?: (period: "day" | "week" | "month" | "year") => void
  historicalData?: Partial<Record<TimePeriod, { time: string; value: number }[]>>
}

type TimePeriod = "day" | "week" | "month" | "year"

const rotateToEnd = <T,>(items: T[], endIndex: number) => {
  if (items.length === 0) return items
  const idx = ((endIndex % items.length) + items.length) % items.length
  return [...items.slice(idx + 1), ...items.slice(0, idx + 1)]
}

export function UsageChart({ data, onTimePeriodChange, historicalData }: UsageChartProps) {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("day")

  const handleTimePeriodChange = (period: TimePeriod) => {
    setTimePeriod(period)
    onTimePeriodChange?.(period)
  }

  const getHistoricalData = () => {
    const now = new Date()

    switch (timePeriod) {
      case "day":
        // Hourly data for 24 hours
        return Array.from({ length: 24 }, (_, i) => ({
          time: `${i.toString().padStart(2, "0")}:00`,
          value: Math.random() * 50 + 20,
        }))
      case "week":
        // Daily data for 7 days
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        const currentDayLabel = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][now.getDay()]
        const dayIndex = days.findIndex((d) => d === currentDayLabel)
        const orderedDays = rotateToEnd(days, dayIndex >= 0 ? dayIndex : days.length - 1)
        return orderedDays.map((day) => ({
          time: day,
          value: Math.random() * 300 + 150,
        }))
      case "month":
        // Weekly data for 4 weeks
        const weekLabels = ["Week 1", "Week 2", "Week 3", "Week 4"]
        const weekOfMonth = Math.min(weekLabels.length - 1, Math.max(0, Math.ceil(now.getDate() / 7) - 1))
        const orderedWeeks = rotateToEnd(weekLabels, weekOfMonth)
        return orderedWeeks.map((week) => ({
          time: week,
          value: Math.random() * 1200 + 800,
        }))
      case "year":
        // Monthly data for 12 months
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        const orderedMonths = rotateToEnd(months, now.getMonth())
        return orderedMonths.map((month) => ({
          time: month,
          value: Math.random() * 5000 + 3000,
        }))
    }
  }

  const historical = historicalData?.[timePeriod] || []
  const chartData = historical.length > 0
    ? historical
    : timePeriod === "day" && data.length > 0
      ? data
      : getHistoricalData()

  return (
    <Card className="p-6 bg-white/80 backdrop-blur-sm border-cyan-200">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-cyan-800">Water Usage</h2>
        <div className="flex gap-2">
          <Button
            variant={timePeriod === "day" ? "default" : "outline"}
            size="sm"
            onClick={() => handleTimePeriodChange("day")}
            className={timePeriod === "day" ? "bg-cyan-600 hover:bg-cyan-700" : "border-cyan-300 text-cyan-700"}
          >
            Day
          </Button>
          <Button
            variant={timePeriod === "week" ? "default" : "outline"}
            size="sm"
            onClick={() => handleTimePeriodChange("week")}
            className={timePeriod === "week" ? "bg-cyan-600 hover:bg-cyan-700" : "border-cyan-300 text-cyan-700"}
          >
            Week
          </Button>
          <Button
            variant={timePeriod === "month" ? "default" : "outline"}
            size="sm"
            onClick={() => handleTimePeriodChange("month")}
            className={timePeriod === "month" ? "bg-cyan-600 hover:bg-cyan-700" : "border-cyan-300 text-cyan-700"}
          >
            Month
          </Button>
          <Button
            variant={timePeriod === "year" ? "default" : "outline"}
            size="sm"
            onClick={() => handleTimePeriodChange("year")}
            className={timePeriod === "year" ? "bg-cyan-600 hover:bg-cyan-700" : "border-cyan-300 text-cyan-700"}
          >
            Year
          </Button>
        </div>
      </div>
      <div className="h-[300px]">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0f2fe" />
              <XAxis dataKey="time" stroke="#0e7490" style={{ fontSize: "12px" }} />
              <YAxis
                stroke="#0e7490"
                style={{ fontSize: "12px" }}
                label={{ value: "Liters", angle: -90, position: "insideLeft", style: { fill: "#0e7490" } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #67e8f9",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#06b6d4"
                strokeWidth={3}
                dot={{ fill: "#0891b2", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground">Waiting for data...</div>
        )}
      </div>
    </Card>
  )
}
