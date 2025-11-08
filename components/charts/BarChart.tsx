"use client"

import type React from "react"

import { useEffect, useRef, useMemo, useCallback } from "react"
import type { DataPoint, ChartConfig } from "@/lib/types"
import { CanvasRenderer } from "@/lib/canvasUtils"
import { aggregateData } from "@/lib/dataGenerator"

interface BarChartProps {
  data: DataPoint[]
  color: string
  config: ChartConfig
  title?: string
  aggregationInterval?: number
}

export const BarChart: React.FC<BarChartProps> = ({ data, color, config, title, aggregationInterval = 5000 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const aggregatedData = useMemo(() => {
    return aggregateData(data, aggregationInterval, "avg").slice(-30)
  }, [data, aggregationInterval])

  const render = useCallback(() => {
    if (!canvasRef.current) return

    const ctx = canvasRef.current.getContext("2d", { willReadFrequently: false })
    if (!ctx) return

    const renderer = new CanvasRenderer(ctx)
    renderer.clear(config.width, config.height, "#ffffff")

    if (config.gridLines !== false) {
      renderer.drawGrid(config.width, config.height, config.width / 10, 30, "#e5e7eb")
    }

    if (aggregatedData.length === 0) return

    const maxValue = Math.max(...aggregatedData.map((d) => d.max))
    const minValue = Math.min(...aggregatedData.map((d) => d.min))
    const range = maxValue - minValue || 1

    const barWidth = ((config.width - config.padding.left - config.padding.right) / aggregatedData.length) * 0.8
    const gap = ((config.width - config.padding.left - config.padding.right) / aggregatedData.length) * 0.2

    aggregatedData.forEach((point, index) => {
      const x = config.padding.left + index * (barWidth + gap)
      const normalized = (point.avg - minValue) / range
      const barHeight = normalized * (config.height - config.padding.top - config.padding.bottom)
      const y = config.height - config.padding.bottom - barHeight

      renderer.drawBar(x, y, barWidth, barHeight, color)

      // Draw value label for every 5th bar
      if (index % 5 === 0) {
        renderer.drawText(
          Math.round(point.avg).toString(),
          x + barWidth / 2,
          config.height - config.padding.bottom + 15,
          "#666",
          10,
          "center",
        )
      }
    })

    if (title) {
      renderer.drawText(title, 10, 20, "#000", 14, "left")
    }
  }, [aggregatedData, color, config, title])

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    canvas.width = config.width
    canvas.height = config.height

    render()
  }, [render, config])

  return (
    <canvas
      ref={canvasRef}
      className="border border-border rounded-lg bg-white w-full h-full"
      style={{ display: "block" }}
    />
  )
}
