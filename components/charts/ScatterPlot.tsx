"use client"

import type React from "react"

import { useEffect, useRef, useMemo, useCallback } from "react"
import type { DataPoint, ChartConfig } from "@/lib/types"
import { CanvasRenderer } from "@/lib/canvasUtils"

interface ScatterPlotProps {
  data: DataPoint[]
  color: string
  config: ChartConfig
  title?: string
  pointRadius?: number
}

export const ScatterPlot: React.FC<ScatterPlotProps> = ({ data, color, config, title, pointRadius = 3 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const sampledData = useMemo(() => {
    if (data.length <= 500) return data
    const step = Math.ceil(data.length / 500)
    return data.filter((_, i) => i % step === 0)
  }, [data])

  const render = useCallback(() => {
    if (!canvasRef.current) return

    const ctx = canvasRef.current.getContext("2d", { willReadFrequently: false })
    if (!ctx) return

    const renderer = new CanvasRenderer(ctx)
    renderer.clear(config.width, config.height, "#ffffff")

    if (config.gridLines !== false) {
      renderer.drawGrid(config.width, config.height, config.width / 10, 30, "#e5e7eb")
    }

    if (sampledData.length === 0) return

    const values = sampledData.map((d) => d.value)
    const minValue = Math.min(...values)
    const maxValue = Math.max(...values)
    const timeRange = sampledData[sampledData.length - 1].timestamp - sampledData[0].timestamp

    sampledData.forEach((point, index) => {
      const x =
        config.padding.left +
        ((point.timestamp - sampledData[0].timestamp) / timeRange) *
          (config.width - config.padding.left - config.padding.right)
      const y =
        config.height -
        config.padding.bottom -
        ((point.value - minValue) / (maxValue - minValue || 1)) *
          (config.height - config.padding.top - config.padding.bottom)

      renderer.drawPoint(x, y, pointRadius, color)
    })

    if (title) {
      renderer.drawText(title, 10, 20, "#000", 14, "left")
    }
  }, [sampledData, color, config, title, pointRadius])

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
