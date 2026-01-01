"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Settings, Power, Droplet } from "lucide-react"

interface ValveControlProps {
  currentUsage: number
  valveOpen: boolean
  onToggle?: (isOpen: boolean) => void
}

export function ValveControl({ currentUsage, valveOpen, onToggle }: ValveControlProps) {
  const [targetVolume, setTargetVolume] = useState(30)
  const [autoMode, setAutoMode] = useState(false)
  const safeTargetVolume = Math.max(Number.isFinite(targetVolume) ? targetVolume : 0, 1)
  const usagePercentage = (currentUsage / safeTargetVolume) * 100

  useEffect(() => {
    if (autoMode && currentUsage >= safeTargetVolume && valveOpen) {
      if (onToggle) onToggle(false)
    }
  }, [autoMode, currentUsage, safeTargetVolume, valveOpen, onToggle])

  const handleValveToggle = () => {
    if (onToggle) onToggle(!valveOpen)
  }

  const handleAutoMode = () => {
    setAutoMode(!autoMode)
  }

  return (
    <Card className="p-6 bg-white/80 backdrop-blur-sm border-cyan-200">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="h-5 w-5 text-cyan-600" />
        <h2 className="text-xl font-bold text-cyan-800">Valve Control</h2>
      </div>

      <div className="space-y-4">
        {/* Target Volume Setting */}
        <div>
          <Label htmlFor="target-volume" className="text-sm font-medium text-cyan-700">
            Target Daily Volume (Liters)
          </Label>
          <Input
            id="target-volume"
            type="number"
            value={targetVolume}
            min={1}
            onChange={(e) => {
              const next = Number(e.target.value)
              setTargetVolume(Number.isFinite(next) && next > 0 ? next : 1)
            }}
            className="mt-1 border-cyan-200 focus:border-cyan-400"
          />
        </div>

        {/* Usage Progress Bar */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-cyan-700">Usage Progress</span>
            <span className="text-sm font-bold text-cyan-600">{usagePercentage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-cyan-100 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                usagePercentage >= 100
                  ? "bg-gradient-to-r from-red-500 to-red-600"
                  : usagePercentage >= 80
                    ? "bg-gradient-to-r from-amber-500 to-orange-500"
                    : "bg-gradient-to-r from-cyan-500 to-blue-600"
              }`}
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {currentUsage.toFixed(1)}L / {safeTargetVolume}L used today
          </p>
        </div>

        {/* Valve Status */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg border border-cyan-200">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${valveOpen ? "bg-green-500" : "bg-red-500"}`}>
              <Droplet className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-cyan-800">Valve Status</p>
              <p className="text-sm text-muted-foreground">
                {valveOpen ? "Open - Water flowing" : "Closed - Water stopped"}
              </p>
            </div>
          </div>
          <div className={`w-3 h-3 rounded-full ${valveOpen ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
        </div>

        {/* Control Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button onClick={handleValveToggle} variant={valveOpen ? "destructive" : "default"} className="gap-2">
            <Power className="h-4 w-4" />
            {valveOpen ? "Close Valve" : "Open Valve"}
          </Button>

          <Button onClick={handleAutoMode} variant={autoMode ? "default" : "outline"} className="gap-2">
            <Settings className="h-4 w-4" />
            {autoMode ? "Auto: ON" : "Auto: OFF"}
          </Button>
        </div>

        {/* Auto Mode Info */}
        {autoMode && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>Auto Mode Enabled:</strong> Valve will automatically close when target volume is reached.
            </p>
          </div>
        )}

        {/* Warning */}
        {usagePercentage >= 90 && usagePercentage < 100 && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-xs text-amber-800">
              <strong>Warning:</strong> You are approaching your daily target volume. Consider reducing usage.
            </p>
          </div>
        )}

        {usagePercentage >= 100 && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs text-red-800">
              <strong>Target Exceeded:</strong> You have exceeded your daily target volume by{" "}
              {(currentUsage - safeTargetVolume).toFixed(1)}L.
            </p>
          </div>
        )}
      </div>
    </Card>
  )
}
