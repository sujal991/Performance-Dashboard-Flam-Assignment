"use client"

import type React from "react"

import { useState, useCallback, useMemo } from "react"
import type { FilterOptions } from "@/lib/types"

interface FilterPanelProps {
  onFilterChange: (filters: FilterOptions) => void
  dataLoad: number
  onLoadChange: (load: number) => void
}

export const FilterPanel: React.FC<FilterPanelProps> = ({ onFilterChange, dataLoad, onLoadChange }) => {
  const [filters, setFilters] = useState<FilterOptions>({
    timeRange: "live",
    aggregation: "raw",
  })

  const [stressTest, setStressTest] = useState(false)

  const handleFilterUpdate = useCallback(
    (newFilters: Partial<FilterOptions>) => {
      const updated = { ...filters, ...newFilters }
      setFilters(updated)
      onFilterChange(updated)
    },
    [filters, onFilterChange],
  )

  const handleStressTest = useCallback(() => {
    setStressTest(!stressTest)
    if (!stressTest) {
      onLoadChange(10000)
    } else {
      onLoadChange(1000)
    }
  }, [stressTest, onLoadChange])

  const timeRangeOptions = useMemo(
    () => [
      { value: "live", label: "Live" },
      { value: "1h", label: "Last Hour" },
      { value: "6h", label: "Last 6 Hours" },
      { value: "24h", label: "Last 24 Hours" },
    ],
    [],
  )

  const aggregationOptions = useMemo(
    () => [
      { value: "raw", label: "Raw Data" },
      { value: "1min", label: "1 Minute" },
      { value: "5min", label: "5 Minutes" },
      { value: "1hour", label: "1 Hour" },
    ],
    [],
  )

  return (
    <div className="bg-card border border-border rounded-lg p-6 space-y-6">
      <div className="space-y-3">
        <label className="block text-sm font-medium text-foreground">Time Range</label>
        <select
          value={filters.timeRange}
          onChange={(e) => handleFilterUpdate({ timeRange: e.target.value as FilterOptions["timeRange"] })}
          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {timeRangeOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-foreground">Data Aggregation</label>
        <select
          value={filters.aggregation}
          onChange={(e) => handleFilterUpdate({ aggregation: e.target.value as FilterOptions["aggregation"] })}
          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {aggregationOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-foreground">
          Data Load: {dataLoad.toLocaleString()} points
        </label>
        <input
          type="range"
          min="100"
          max="10000"
          step="100"
          value={dataLoad}
          onChange={(e) => onLoadChange(Number(e.target.value))}
          className="w-full h-2 bg-input rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>100</span>
          <span>10,000</span>
        </div>
      </div>

      <button
        onClick={handleStressTest}
        className={`w-full py-2 px-4 rounded-md font-medium transition-colors ${
          stressTest
            ? "bg-destructive text-destructive-foreground hover:opacity-90"
            : "bg-primary text-primary-foreground hover:opacity-90"
        }`}
      >
        {stressTest ? "Stop Stress Test" : "Start Stress Test (10k points)"}
      </button>

      <div className="pt-4 border-t border-border text-xs text-muted-foreground space-y-1">
        <p>Current Settings:</p>
        <p>• Time Range: {filters.timeRange}</p>
        <p>• Aggregation: {filters.aggregation}</p>
        <p>• Load: {dataLoad.toLocaleString()} points</p>
      </div>
    </div>
  )
}
