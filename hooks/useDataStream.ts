"use client"

import { useEffect, useRef, useCallback, useState } from "react"
import { DataGenerator } from "@/lib/dataGenerator"
import type { SeriesData } from "@/lib/types"

interface UseDataStreamOptions {
  numSeries?: number
  updateInterval?: number
  pointsPerUpdate?: number
}

export const useDataStream = ({
  numSeries = 4,
  updateInterval = 100,
  pointsPerUpdate = 10,
}: UseDataStreamOptions = {}) => {
  const generatorRef = useRef(new DataGenerator(numSeries))
  const [allSeries, setAllSeries] = useState<SeriesData[]>([])
  const intervalRef = useRef<NodeJS.Timeout>()
  const lastUpdateRef = useRef(Date.now())

  useEffect(() => {
    const generator = generatorRef.current
    for (let i = 0; i < numSeries; i++) {
      const seriesId = `series-${i}`
      generator.generateBatch(seriesId, 100, updateInterval)
    }
    setAllSeries(generator.getAllSeries())
  }, [numSeries, updateInterval])

  const startStreaming = useCallback(() => {
    if (intervalRef.current) return

    intervalRef.current = setInterval(() => {
      const generator = generatorRef.current

      for (let i = 0; i < numSeries; i++) {
        const seriesId = `series-${i}`
        generator.generateBatch(seriesId, pointsPerUpdate, updateInterval)
        generator.pruneData(seriesId, 50000)
      }

      setAllSeries((prev) => [...generator.getAllSeries()])
      lastUpdateRef.current = Date.now()
    }, updateInterval)
  }, [numSeries, pointsPerUpdate, updateInterval])

  const stopStreaming = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = undefined
    }
  }, [])

  const reset = useCallback(() => {
    stopStreaming()
    generatorRef.current = new DataGenerator(numSeries)
    setAllSeries([])
  }, [stopStreaming, numSeries])

  useEffect(() => {
    startStreaming()
    return () => stopStreaming()
  }, [startStreaming, stopStreaming])

  return {
    series: allSeries,
    startStreaming,
    stopStreaming,
    reset,
    lastUpdate: lastUpdateRef.current,
  }
}
