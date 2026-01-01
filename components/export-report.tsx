"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, FileSpreadsheet } from "lucide-react"
import { useState } from "react"

interface ExportReportProps {
  totalUsage: number
  flowRate: number
  leakDetected: boolean
  usageHistory: { time: string; value: number }[]
  timeRange: "day" | "week" | "month" | "year"
  historicalData?: Partial<Record<"day" | "week" | "month" | "year", { time: string; value: number }[]>>
  customDateLabel?: string
  customDateData?: { time: string; value: number }[]
  customDateTotal?: number
}

export function ExportReport({
  totalUsage,
  flowRate,
  leakDetected,
  usageHistory,
  timeRange,
  historicalData,
  customDateLabel,
  customDateData,
  customDateTotal,
}: ExportReportProps) {
  const [isExporting, setIsExporting] = useState(false)

  const hasCustomSelection = !!customDateLabel
  const hasCustomData = !!customDateData && customDateData.length > 0
  const hasCustomTotal = Number.isFinite(customDateTotal)

  const periodData = hasCustomSelection
    ? hasCustomData
      ? customDateData!
      : []
    : timeRange === "day"
      ? usageHistory
      : historicalData?.[timeRange] || []
  let periodDataWithFallback = hasCustomSelection && !hasCustomData && hasCustomTotal
    ? [{ time: "Total", value: customDateTotal as number }]
    : periodData

  let numericValues = periodDataWithFallback
    .map((item) => (Number.isFinite(item.value) ? item.value : Number(item.value)))
    .filter((v) => Number.isFinite(v))

  let summedUsage = numericValues.reduce((sum, v) => sum + v, 0)

  // If a custom date is selected and deltas sum to zero but we have a daily total, use the daily total
  if (hasCustomSelection && hasCustomTotal && summedUsage === 0) {
    periodDataWithFallback = [{ time: "Total", value: customDateTotal as number }]
    numericValues = [customDateTotal as number]
    summedUsage = customDateTotal as number
  }

  const statsTotalUsage = hasCustomSelection
    ? summedUsage
    : timeRange === "day"
      ? totalUsage
      : summedUsage

  const generateExcelData = () => {
    // Calculate summary statistics
    const avgUsage = numericValues.length > 0 ? summedUsage / numericValues.length : 0
    const maxUsage = numericValues.length > 0 ? Math.max(...numericValues) : 0
    const minUsage = numericValues.length > 0 ? Math.min(...numericValues) : 0
    const leakIncidents = numericValues.filter((v) => v > 3.5).length

    return {
      summary: {
        totalUsage: statsTotalUsage.toFixed(2),
        currentFlowRate: flowRate.toFixed(2),
        averageUsage: avgUsage.toFixed(2),
        maxUsage: maxUsage.toFixed(2),
        minUsage: minUsage.toFixed(2),
        leakIncidents,
        leakStatus: leakDetected ? "Active" : "None",
        timeRange,
        generatedDate: new Date().toLocaleString(),
      },
      detailedData: periodDataWithFallback,
    }
  }

  const exportToExcel = async () => {
    setIsExporting(true)

    try {
      // Dynamically import xlsx library
      const XLSX = await import("xlsx")
      const data = generateExcelData()

      // Create workbook
      const wb = XLSX.utils.book_new()

      // Summary sheet
      const summaryData = [
        ["Water Usage Report"],
        ["Generated:", data.summary.generatedDate],
        ["Time Range:", customDateLabel ?? data.summary.timeRange],
        [""],
        ["Summary Statistics"],
        ["Total Usage (L):", data.summary.totalUsage],
        ["Current Flow Rate (L/min):", data.summary.currentFlowRate],
        ["Average Usage (L):", data.summary.averageUsage],
        ["Maximum Usage (L):", data.summary.maxUsage],
        ["Minimum Usage (L):", data.summary.minUsage],
        ["Leak Incidents:", data.summary.leakIncidents],
        ["Leak Status:", data.summary.leakStatus],
      ]
      const wsSummary = XLSX.utils.aoa_to_sheet(summaryData)
      XLSX.utils.book_append_sheet(wb, wsSummary, "Summary")

      // Detailed data sheet
      const detailedData = [
        ["Time", "Usage (L)"],
        ...data.detailedData.map((item) => [item.time, item.value.toFixed(2)]),
      ]
      const wsDetailed = XLSX.utils.aoa_to_sheet(detailedData)
      XLSX.utils.book_append_sheet(wb, wsDetailed, "Detailed Usage")

      // Generate file name with timestamp
      const fileName = `water-usage-report-${timeRange}-${new Date().toISOString().split("T")[0]}.xlsx`
      const labeledFileName = customDateLabel
        ? `water-usage-report-${customDateLabel}.xlsx`
        : fileName

      // Write file
      XLSX.writeFile(wb, labeledFileName)
    } catch (error) {
      console.error("Export failed:", error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-cyan-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-cyan-800 flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Export Usage Report
            </CardTitle>
            <CardDescription>Download detailed water usage data in Excel format</CardDescription>
          </div>
          <Button
            onClick={exportToExcel}
            disabled={isExporting || periodDataWithFallback.length === 0}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
          >
            <Download className="h-4 w-4 mr-2" />
            {isExporting ? "Exporting..." : "Export to Excel"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Time Range</p>
            <p className="font-semibold text-cyan-700 capitalize">{customDateLabel ?? timeRange}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Data Points</p>
            <p className="font-semibold text-cyan-700">{periodDataWithFallback.length}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total Usage</p>
            <p className="font-semibold text-cyan-700">{statsTotalUsage.toFixed(2)} L</p>
          </div>
          <div>
            <p className="text-muted-foreground">File Format</p>
            <p className="font-semibold text-cyan-700">Excel (.xlsx)</p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-4">
          Report includes summary statistics, detailed usage data by time period, and leak incident tracking.
        </p>
      </CardContent>
    </Card>
  )
}
