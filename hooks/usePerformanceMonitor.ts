"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type { PerformanceMetrics } from "@/lib/types"
import { PerformanceMonitor } from "@/lib/performanceUtils"

export const usePerformanceMonitor = () => {
  const monitorRef = useRef(new PerformanceMonitor())
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 0,
    memoryUsageMB: 0,
    renderTime: 0,
    updateTime: 0,
  })
  const animationFrameRef = useRef<number>()

  const startMonitoring = useCallback(() => {
    const monitor = monitorRef.current

    const measureFrame = () => {
      const start = performance.now()

      // Update metrics
      const fps = monitor.updateFPS()
      const memoryUsageMB = monitor.getMemoryUsage()

      const renderTime = performance.now() - start

      setMetrics((prev) => ({
        fps: fps || prev.fps,
        memoryUsageMB,
        renderTime,
        updateTime: prev.updateTime,
      }))

      animationFrameRef.current = requestAnimationFrame(measureFrame)
    }

    animationFrameRef.current = requestAnimationFrame(measureFrame)
  }, [])

  const stopMonitoring = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
  }, [])

  useEffect(() => {
    startMonitoring()
    return () => stopMonitoring()
  }, [startMonitoring, stopMonitoring])

  return {
    metrics,
    getAverageFPS: () => monitorRef.current.getAverageFPS(),
    getFPSHistory: () => monitorRef.current.getFPSHistory(),
  }
}
