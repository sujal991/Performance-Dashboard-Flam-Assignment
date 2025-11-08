"use client"

import type React from "react"

import { useEffect, useRef, useMemo, useCallback } from "react"
import type { DataPoint, ChartConfig, HeatmapCell } from "@/lib/types"
import { CanvasRenderer } from "@/lib/canvasUtils"

interface HeatmapProps {
  data: DataPoint[]
  color: string
  config: ChartConfig
  title?: string
  gridSize?: number
}

export const Heatmap: React.FC<HeatmapProps> = ({ data, color, config, title, gridSize = 20 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const heatmapCells = useMemo(() => {
    if (data.length === 0) return []

    const cells: HeatmapCell[] = []
    const grid = new Map<string, number>()

    data.forEach((point) => {
      const gridX = Math.floor((point.timestamp % 1000) / (1000 / gridSize))
      const gridY = Math.floor((point.value / 100) * gridSize)
      const key = `${gridX},${gridY}`
      grid.set(key, (grid.get(key) || 0) + 1)
    })

    const maxDensity = Math.max(...Array.from(grid.values()))

    grid.forEach((count, key) => {
      const [gridX, gridY] = key.split(",").map(Number)
      const intensity = count / maxDensity
      const alpha = Math.floor(intensity * 255)
      const hue = Math.floor(intensity * 360)
      cells.push({
        x: gridX,
        y: gridY,
        value: intensity,
        color: `hsla(${hue}, 100%, 50%, ${alpha / 255})`,
      })
    })

    return cells
  }, [data, gridSize])

  const render = useCallback(() => {
    if (!canvasRef.current) return

    const ctx = canvasRef.current.getContext("2d", { willReadFrequently: false })
    if (!ctx) return

    const renderer = new CanvasRenderer(ctx)
    renderer.clear(config.width, config.height, "#ffffff")

    if (heatmapCells.length === 0) return

    const cellWidth = (config.width - config.padding.left - config.padding.right) / gridSize
    const cellHeight = (config.height - config.padding.top - config.padding.bottom) / gridSize

    heatmapCells.forEach((cell) => {
      const x = config.padding.left + cell.x * cellWidth
      const y = config.padding.top + cell.y * cellHeight
      renderer.drawBar(x, y, cellWidth, cellHeight, cell.color)
    })

    if (title) {
      renderer.drawText(title, 10, 20, "#000", 14, "left")
    }
  }, [heatmapCells, config, title])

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
