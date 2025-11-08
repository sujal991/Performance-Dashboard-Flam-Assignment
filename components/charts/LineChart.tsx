"use client"

import React from "react"
import type { DataPoint, ChartConfig } from "@/lib/types"
import { CanvasRenderer } from "@/lib/canvasUtils"

interface LineChartProps {
  data: DataPoint[]
  color: string
  config: ChartConfig
  title?: string
  animate?: boolean
}

const LineChartComponent: React.FC<LineChartProps> = React.memo(({ data, color, config, title, animate = false }) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const animationFrameRef = React.useRef<number>()

  const scaledPoints = React.useMemo(() => {
    if (data.length < 2) return []

    const values = data.map((d) => d.value)
    const minValue = Math.min(...values)
    const maxValue = Math.max(...values)
    const renderer = new CanvasRenderer(new OffscreenCanvas(1, 1).getContext("2d")!)

    return data.map((point, index) =>
      renderer.scalePoint(
        point.value,
        minValue,
        maxValue,
        config.width,
        config.height,
        index,
        data.length,
        config.padding,
      ),
    )
  }, [data, config])

  const render = React.useCallback(() => {
    if (!canvasRef.current) return

    const ctx = canvasRef.current.getContext("2d", { willReadFrequently: false })
    if (!ctx) return

    const renderer = new CanvasRenderer(ctx)

    // Clear canvas
    renderer.clear(config.width, config.height, "#ffffff")

    // Draw grid
    if (config.gridLines !== false) {
      const gridSpacing = config.width / 10
      renderer.drawGrid(config.width, config.height, gridSpacing, 30, "#e5e7eb")
    }

    // Draw line
    if (scaledPoints.length > 1) {
      renderer.drawLine(scaledPoints, color, 2, false)
    }

    // Draw data points
    scaledPoints.forEach((point, index) => {
      if (index % Math.max(1, Math.floor(data.length / 50)) === 0) {
        renderer.drawPoint(point[0], point[1], 3, color)
      }
    })

    // Draw title
    if (title) {
      renderer.drawText(title, 10, 20, "#000", 14, "left")
    }
  }, [scaledPoints, color, config, title, data.length])

  React.useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    canvas.width = config.width
    canvas.height = config.height

    render()

    if (animate) {
      const animLoop = () => {
        render()
        animationFrameRef.current = requestAnimationFrame(animLoop)
      }
      animationFrameRef.current = requestAnimationFrame(animLoop)
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [render, animate, config])

  return (
    <canvas
      ref={canvasRef}
      className="border border-border rounded-lg bg-white w-full h-full"
      style={{ display: "block" }}
    />
  )
})

export const LineChart = LineChartComponent
