"use client"

import type React from "react"

import { useRef, useState, useCallback, useMemo } from "react"
import type { DataPoint } from "@/lib/types"

interface DataTableProps {
  data: DataPoint[]
  itemHeight?: number
  containerHeight?: number
}

export const DataTable: React.FC<DataTableProps> = ({ data, itemHeight = 40, containerHeight = 600 }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)

  const visibleRange = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight))
    const endIndex = Math.min(data.length, Math.ceil((scrollTop + containerHeight) / itemHeight) + 1)
    return { startIndex, endIndex }
  }, [scrollTop, itemHeight, containerHeight, data.length])

  const visibleItems = useMemo(() => {
    return data.slice(visibleRange.startIndex, visibleRange.endIndex)
  }, [data, visibleRange])

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget
    setScrollTop(target.scrollTop)
  }, [])

  const totalHeight = data.length * itemHeight
  const offsetY = visibleRange.startIndex * itemHeight

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="border border-border rounded-lg bg-card overflow-auto"
      style={{ height: `${containerHeight}px` }}
    >
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 bg-card border-b border-border">
          <tr>
            <th className="px-4 py-3 text-left font-semibold text-foreground w-1/3">Timestamp</th>
            <th className="px-4 py-3 text-right font-semibold text-foreground w-1/3">Value</th>
            <th className="px-4 py-3 text-right font-semibold text-foreground w-1/3">Category</th>
          </tr>
        </thead>
      </table>

      <div style={{ height: `${totalHeight}px`, position: "relative" }}>
        <div
          style={{
            transform: `translateY(${offsetY}px)`,
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
          }}
        >
          <table className="w-full border-collapse text-sm">
            <tbody>
              {visibleItems.map((item, idx) => {
                const actualIndex = visibleRange.startIndex + idx
                return (
                  <tr
                    key={actualIndex}
                    className={`border-b border-border hover:bg-secondary/30 transition-colors ${
                      actualIndex % 2 === 0 ? "bg-card" : "bg-secondary/10"
                    }`}
                    style={{ height: `${itemHeight}px` }}
                  >
                    <td className="px-4 py-2 text-foreground">{new Date(item.timestamp).toLocaleTimeString()}</td>
                    <td className="px-4 py-2 text-right text-foreground font-mono">{item.value.toFixed(2)}</td>
                    <td className="px-4 py-2 text-right text-muted-foreground text-xs">{item.category || "—"}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-muted-foreground px-4 py-2 border-t border-border bg-secondary/20">
        Showing {visibleRange.startIndex + 1} - {Math.min(visibleRange.endIndex, data.length)} of{" "}
        {data.length.toLocaleString()} rows
      </div>
    </div>
  )
}
