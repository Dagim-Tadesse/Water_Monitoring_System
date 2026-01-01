"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { Droplet, Activity, AlertTriangle, TrendingUp, Droplets, Power, Database } from "lucide-react"
import { UsageChart } from "@/components/usage-chart"
import { WaterTips } from "@/components/water-tips"
import { ValveControl } from "@/components/valve-control"
import { PredictiveUsage } from "@/components/predictive-usage"
import { HistoricalSummary } from "@/components/historical-summary"
import { DynamicAlerts } from "@/components/dynamic-alerts"
import { ExportReport } from "@/components/export-report"

import {
  subscribeSensorData,
  setValveState,
  logUsageData,
  subscribeUsageHistory,
  type SensorData,
  type UsageHistorySnapshot,
} from "@/lib/firebase"

export default function WaterDashboard() {
  const [demoMode, setDemoMode] = useState(false)
  const [currentUsage, setCurrentUsage] = useState(0)
  const [totalUsage, setTotalUsage] = useState(0)
  const [flowRate, setFlowRate] = useState(0)
  const [usageHistory, setUsageHistory] = useState<{ time: string; value: number }[]>([])
  const [leakDetected, setLeakDetected] = useState(false)
  const [currentHour, setCurrentHour] = useState(new Date().getHours())
  const [valveOpen, setValveOpen] = useState(true)
  const [selectedTimePeriod, setSelectedTimePeriod] = useState<"day" | "week" | "month" | "year">("day")
  const [customExportDate, setCustomExportDate] = useState<Date | null>(null)
  const [historicalChart, setHistoricalChart] = useState<Record<string, { time: string; value: number }[]>>({
    day: [],
    week: [],
    month: [],
    year: [],
  })
  const [daySeriesByDate, setDaySeriesByDate] = useState<Record<string, { time: string; value: number }[]>>({})
  const [dailyTotalsByDate, setDailyTotalsByDate] = useState<Record<string, number>>({})
  const lastReadingRef = useRef<{ totalUsage: number; timestamp: number } | null>(null)
  const valveOpenRef = useRef<boolean>(true)

  const formatDateKey = (d: Date) => {
    const year = d.getFullYear()
    const month = (d.getMonth() + 1).toString().padStart(2, "0")
    const day = d.getDate().toString().padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  const normalizeDateKeyFromString = (dateStr: string) => {
    const parts = dateStr.split("-")
    if (parts.length >= 3) {
      const [y, m, d] = parts
      return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`
    }
    return dateStr
  }

  const buildAggregates = (usage: UsageHistorySnapshot) => {
    const entriesByDate = Object.entries(usage || {}) // [date, samples]
      .map(([date, samples]) => {
        const normalized = Object.values(samples || {}).map((s) => ({
          flowRate: Number(s.flowRate) || 0,
          totalUsage: Number(s.totalUsage) || 0,
          timestamp: Number(s.timestamp) || 0,
        }))
        const sorted = normalized.sort((a, b) => a.timestamp - b.timestamp)
        return { date, samples: sorted }
      })
      .filter((d) => d.samples.length > 0)

    const dailyTotals = entriesByDate.map(({ date, samples }) => {
      const last = samples[samples.length - 1]
      const minUsage = Math.min(...samples.map((s) => s.totalUsage))
      const maxUsage = Math.max(...samples.map((s) => s.totalUsage))
      let total = Math.max(0, maxUsage - minUsage)
      if (total === 0) {
        total = Math.max(0, last.totalUsage)
      }
      return { date, total, samples }
    })
    const dailyTotalsMap = Object.fromEntries(dailyTotals.map((d) => [d.date, d.total]))

    // Day (today): use deltas between successive samples for a finer chart
    const daySeriesMap: Record<string, { time: string; value: number }[]> = {}
    entriesByDate.forEach(({ date, samples }) => {
      const series = samples.slice(1).map((sample, idx) => {
        const prev = samples[idx]
        const delta = Math.max(0, sample.totalUsage - prev.totalUsage)
        const time = new Date(sample.timestamp).toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        })
        return { time, value: delta }
      })
      daySeriesMap[date] = series
    })
    const todayKey = formatDateKey(new Date())
    const daySeries = daySeriesMap[todayKey] || []

    // Week: last 7 days totals (ending today)
    const now = new Date()
    const weekSeries: { time: string; value: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = formatDateKey(d)
      const dayTotal = dailyTotals.find((dt) => dt.date === key)?.total || 0
      const label = d.toLocaleDateString("en-US", { weekday: "short" })
      weekSeries.push({ time: label, value: Number(dayTotal.toFixed(2)) })
    }

    // Month: last 4 weeks (28 days), bucket by week index
    const monthSeries = [0, 0, 0, 0]
    const dayTotalsByDate = Object.fromEntries(dailyTotals.map((d) => [d.date, d.total]))
    for (let i = 27; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = formatDateKey(d)
      const weekBucket = Math.floor((27 - i) / 7) // 0..3
      monthSeries[weekBucket] += dayTotalsByDate[key] || 0
    }
    const monthSeriesLabeled = monthSeries.map((value, idx) => ({ time: `Week ${idx + 1}`, value: Number(value.toFixed(2)) }))

    // Year: last 12 months, bucket by month
    const yearSeries: { time: string; value: number }[] = []
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now)
      d.setMonth(now.getMonth() - i)
      const yearMonth = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}`
      const monthlyTotal = dailyTotals
        .filter((dt) => dt.date.startsWith(yearMonth))
        .reduce((sum, dt) => sum + dt.total, 0)
      const label = d.toLocaleDateString("en-US", { month: "short" })
      yearSeries.push({ time: label, value: Number(monthlyTotal.toFixed(2)) })
    }

    // Normalize keys so lookups work whether keys are padded or not
    const paddedDaySeriesMap: Record<string, { time: string; value: number }[]> = {}
    Object.entries(daySeriesMap).forEach(([k, v]) => {
      const norm = normalizeDateKeyFromString(k)
      paddedDaySeriesMap[k] = v
      paddedDaySeriesMap[norm] = v
    })

    const paddedDailyTotalsMap: Record<string, number> = {}
    Object.entries(dailyTotalsMap).forEach(([k, v]) => {
      const norm = normalizeDateKeyFromString(k)
      paddedDailyTotalsMap[k] = v
      paddedDailyTotalsMap[norm] = v
    })

    setHistoricalChart({
      day: daySeries,
      week: weekSeries,
      month: monthSeriesLabeled,
      year: yearSeries,
    })
    setDaySeriesByDate(paddedDaySeriesMap)
    setDailyTotalsByDate(paddedDailyTotalsMap)
  }

  useEffect(() => {
    if (demoMode) {
      // Demo mode: simulate data
      const interval = setInterval(() => {
        const newFlowRate = Math.random() * 5
        const newUsage = Math.random() * 2

        const timestamp = new Date().toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        })

        setFlowRate(newFlowRate)
        setCurrentUsage(newUsage)
        setTotalUsage((prev) => prev + newUsage)
        setCurrentHour(new Date().getHours())

        setUsageHistory((prev) => {
          const newHistory = [...prev, { time: timestamp, value: newUsage }]
          return newHistory.slice(-15)
        })

        const normalLeak = newFlowRate > 3.5
        setLeakDetected(normalLeak)
      }, 2000)

      return () => clearInterval(interval)
    } else {
      // Real mode: Connect to Firebase
      lastReadingRef.current = null
      const unsubscribe = subscribeSensorData((data: SensorData) => {
        setFlowRate(data.flowRate)
        setTotalUsage(data.totalUsage)
        setCurrentHour(new Date().getHours())

        if (typeof data.valveOpen === "boolean") {
          valveOpenRef.current = data.valveOpen
          setValveOpen(data.valveOpen)
        }

        const prev = lastReadingRef.current
        const deltaUsage = prev ? Math.max(data.totalUsage - prev.totalUsage, 0) : 0
        setCurrentUsage(deltaUsage)

        const timestamp = new Date(data.timestamp).toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        })

        setUsageHistory((prev) => {
          const newHistory = [...prev, { time: timestamp, value: deltaUsage }]
          return newHistory.slice(-15)
        })

        lastReadingRef.current = { totalUsage: data.totalUsage, timestamp: data.timestamp }

        // Mirror to usage history for charts (per-sample entry)
        void logUsageData(data.flowRate, data.totalUsage, data.timestamp)

        // Detect leaks: high flow OR flow when valve closed
        const effectiveValveOpen = typeof data.valveOpen === "boolean" ? data.valveOpen : valveOpenRef.current
        const normalLeak = data.flowRate > 3.5
        const valveClosedLeak = !effectiveValveOpen && data.flowRate > 0.1
        setLeakDetected(normalLeak || valveClosedLeak)
      })

      return () => unsubscribe()
    }
  }, [demoMode])

  useEffect(() => {
    const unsubscribe = subscribeUsageHistory((usage) => {
      buildAggregates(usage)
    })
    return () => unsubscribe()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50">
      {/* Header */}
      <header className="border-b border-cyan-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 p-2">
                <Droplets className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-balance bg-gradient-to-r from-cyan-700 to-blue-800 bg-clip-text text-transparent">
                  IoT Water Monitoring System
                </h1>
                <p className="text-sm text-muted-foreground">Real-time sustainable water management</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!demoMode && (
                <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                  <Database className="h-3 w-3" />
                  <span>Firebase Ready</span>
                </div>
              )}
              <Button
                variant={demoMode ? "default" : "outline"}
                onClick={() => setDemoMode(!demoMode)}
                className="gap-2"
              >
                <Power className="h-4 w-4" />
                {demoMode ? "Demo Mode ON" : "Live Mode"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="p-6 bg-gradient-to-br from-cyan-500 to-cyan-600 text-white border-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-cyan-100 text-sm font-medium">Current Flow Rate</p>
                <p className="text-3xl font-bold mt-2">{flowRate.toFixed(2)}</p>
                <p className="text-cyan-100 text-xs mt-1">Liters/min</p>
              </div>
              <Activity className="h-10 w-10 text-cyan-100" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Current Usage</p>
                <p className="text-3xl font-bold mt-2">{currentUsage.toFixed(2)}</p>
                <p className="text-blue-100 text-xs mt-1">Liters</p>
              </div>
              <Droplet className="h-10 w-10 text-blue-100" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-teal-500 to-teal-600 text-white border-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-teal-100 text-sm font-medium">Total Usage Today</p>
                <p className="text-3xl font-bold mt-2">{totalUsage.toFixed(1)}</p>
                <p className="text-teal-100 text-xs mt-1">Liters</p>
              </div>
              <TrendingUp className="h-10 w-10 text-teal-100" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-amber-500 to-orange-500 text-white border-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-100 text-sm font-medium">System Status</p>
                <p className="text-xl font-bold mt-2">{leakDetected ? "Alert" : "Normal"}</p>
                <p className="text-amber-100 text-xs mt-1">
                  {leakDetected ? "High flow detected" : "All systems operational"}
                </p>
              </div>
              <AlertTriangle className={`h-10 w-10 ${leakDetected ? "text-white animate-pulse" : "text-amber-100"}`} />
            </div>
          </Card>
        </div>

        {/* Dynamic Alerts System */}
        <div className="mb-8">
          <DynamicAlerts
            totalUsage={totalUsage}
            flowRate={flowRate}
            currentHour={currentHour}
            leakDetected={leakDetected}
            valveOpen={valveOpen}
          />
        </div>

        {/* Charts and Tips */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          <div className="lg:col-span-2">
            <UsageChart
              data={usageHistory}
              historicalData={historicalChart as Partial<Record<"day" | "week" | "month" | "year", { time: string; value: number }[]>>}
              onTimePeriodChange={setSelectedTimePeriod}
            />
          </div>
          <div>
            <WaterTips totalUsage={totalUsage} currentHour={currentHour} />
          </div>
        </div>

        {/* Valve Control and Predictive Usage */}
        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          <ValveControl
            currentUsage={totalUsage}
            valveOpen={valveOpen}
            onToggle={async (open) => {
              valveOpenRef.current = open
              setValveOpen(open)
              try {
                await setValveState(open)
              } catch (e) {
                // no-op if write fails; UI will resync from Firebase
              }
            }}
          />
          <PredictiveUsage currentUsage={totalUsage} currentHour={currentHour} />
        </div>

        {/* Historical Summary */}
        <div className="mb-8">
          <HistoricalSummary totalUsage={totalUsage} />
        </div>

        {/* Export Report */}
        <div className="mb-8 space-y-4">
          <Card className="p-4 bg-white/80 backdrop-blur-sm border-cyan-200">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <p className="text-sm font-semibold text-cyan-800">Custom Single-Day Export</p>
                <p className="text-xs text-muted-foreground">Pick a date to export that day’s usage data</p>
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="border-cyan-300 text-cyan-700">
                    {customExportDate ? format(customExportDate, "yyyy-MM-dd") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    mode="single"
                    selected={customExportDate ?? undefined}
                    onSelect={(date) => setCustomExportDate(date ?? null)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </Card>
          <ExportReport
            totalUsage={totalUsage}
            flowRate={flowRate}
            leakDetected={leakDetected}
            usageHistory={usageHistory}
            timeRange={selectedTimePeriod}
            historicalData={historicalChart}
            customDateLabel={customExportDate ? format(customExportDate, "yyyy-MM-dd") : undefined}
            customDateData={customExportDate ? daySeriesByDate[formatDateKey(customExportDate)] || [] : undefined}
            customDateTotal={customExportDate ? dailyTotalsByDate[formatDateKey(customExportDate)] : undefined}
          />
        </div>

        {/* Project Info */}
        <Card className="p-6 bg-white/80 backdrop-blur-sm border-cyan-200">
          <h2 className="text-xl font-bold text-cyan-800 mb-4">About This Project</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-cyan-700 mb-2">System Components</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• YF-S201 Hall-effect Flow Sensor</li>
                <li>• ESP32 Microcontroller</li>
                <li>• Firebase Realtime Database</li>
                <li>• Automated Conservation System</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-cyan-700 mb-2">Key Features</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Real-time water flow monitoring</li>
                <li>• Predictive usage tracking</li>
                <li>• Automated valve control</li>
                <li>• Dynamic conservation alerts</li>
              </ul>
            </div>
          </div>
        </Card>
      </main>
    </div>
  )
}
