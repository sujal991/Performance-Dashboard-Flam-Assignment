"use client"

import type React from "react"

import { useState, useCallback } from "react"

interface TimeRangeSelectorProps {
  onRangeChange: (startTime: number, endTime: number) => void
}

export const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({ onRangeChange }) => {
  const [customRange, setCustomRange] = useState(false)
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")

  const handleQuickRange = useCallback(
    (hours: number) => {
      const end = Date.now()
      const start = end - hours * 3600 * 1000
      onRangeChange(start, end)
    },
    [onRangeChange],
  )

  const handleCustomRange = useCallback(() => {
    if (startTime && endTime) {
      const start = new Date(startTime).getTime()
      const end = new Date(endTime).getTime()
      if (start < end) {
        onRangeChange(start, end)
      }
    }
  }, [startTime, endTime, onRangeChange])

  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-3">
      <h3 className="font-semibold text-foreground">Quick Range</h3>
      <div className="grid grid-cols-4 gap-2">
        {[1, 6, 12, 24].map((hours) => (
          <button
            key={hours}
            onClick={() => handleQuickRange(hours)}
            className="px-3 py-1 text-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/80 transition-colors"
          >
            {hours}h
          </button>
        ))}
      </div>

      {customRange && (
        <div className="border-t border-border pt-3 mt-3 space-y-2">
          <h3 className="font-semibold text-foreground text-sm">Custom Range</h3>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full px-3 py-1 border border-input rounded text-sm bg-background text-foreground"
            placeholder="Start Time"
          />
          <input
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full px-3 py-1 border border-input rounded text-sm bg-background text-foreground"
            placeholder="End Time"
          />
          <button
            onClick={handleCustomRange}
            className="w-full px-3 py-1 text-sm bg-primary text-primary-foreground rounded hover:opacity-90 transition-colors"
          >
            Apply Range
          </button>
        </div>
      )}

      <button
        onClick={() => setCustomRange(!customRange)}
        className="w-full px-3 py-1 text-sm text-muted-foreground hover:text-foreground transition-colors border border-border rounded"
      >
        {customRange ? "Hide Custom" : "Custom Range"}
      </button>
    </div>
  )
}
