"use client"

import type React from "react"

import type { PerformanceMetrics } from "@/lib/types"

interface PerformanceMonitorProps {
  metrics: PerformanceMetrics
  averageFPS: number
  dataPoints: number
}

export const PerformanceMonitorUI: React.FC<PerformanceMonitorProps> = ({ metrics, averageFPS, dataPoints }) => {
  const fpsColor =
    metrics.fps >= 55
      ? "text-green-600 dark:text-green-400"
      : metrics.fps >= 45
        ? "text-yellow-600 dark:text-yellow-400"
        : "text-red-600 dark:text-red-400"

  const memoryColor =
    metrics.memoryUsageMB < 100
      ? "text-green-600 dark:text-green-400"
      : metrics.memoryUsageMB < 200
        ? "text-yellow-600 dark:text-yellow-400"
        : "text-red-600 dark:text-red-400"

  return (
    <div className="bg-card border border-border rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">FPS (Current)</p>
        <p className={`text-2xl font-bold ${fpsColor}`}>{metrics.fps}</p>
        <p className="text-xs text-muted-foreground">Avg: {averageFPS.toFixed(1)}</p>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Memory</p>
        <p className={`text-2xl font-bold ${memoryColor}`}>{metrics.memoryUsageMB}MB</p>
        <p className="text-xs text-muted-foreground">Heap usage</p>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Render Time</p>
        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{metrics.renderTime.toFixed(2)}ms</p>
        <p className="text-xs text-muted-foreground">Per frame</p>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Data Points</p>
        <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{(dataPoints / 1000).toFixed(1)}k</p>
        <p className="text-xs text-muted-foreground">Total loaded</p>
      </div>
    </div>
  )
}
