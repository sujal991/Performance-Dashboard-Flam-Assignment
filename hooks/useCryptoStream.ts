"use client"

import { useEffect, useRef, useCallback, useState } from "react"
import type { SeriesData, DataPoint } from "@/lib/types"

interface UseCryptoStreamOptions {
  pair?: string
  useRealData?: boolean
  maxPoints?: number
}

export const useCryptoStream = ({
  pair = "BTC-USD",
  useRealData = true,
  maxPoints = 5000,
}: UseCryptoStreamOptions = {}) => {
  const [series, setSeries] = useState<SeriesData>({
    id: pair,
    label: `${pair} Price`,
    data: [],
    color: "#f59e0b",
  })

  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const eventSourceRef = useRef<EventSource | null>(null)
  const dataBufferRef = useRef<DataPoint[]>([])
  const lastUpdateRef = useRef<number>(Date.now())

  const connectToRealData = useCallback(() => {
    if (eventSourceRef.current) return

    const eventSource = new EventSource(`/api/realtime?pair=${pair}`)

    eventSource.onmessage = (event) => {
      try {
        const dataPoint: DataPoint = JSON.parse(event.data)
        dataBufferRef.current.push(dataPoint)

        // Keep only last N points
        if (dataBufferRef.current.length > maxPoints) {
          dataBufferRef.current.shift()
        }

        setSeries((prev) => ({
          ...prev,
          data: [...dataBufferRef.current],
        }))

        setError(null)
        setIsConnected(true)
        lastUpdateRef.current = Date.now()
      } catch (err) {
        console.error("[v0] Error parsing crypto data:", err)
      }
    }

    eventSource.onerror = () => {
      setError("Connection lost to data feed")
      setIsConnected(false)
      eventSource.close()
      eventSourceRef.current = null

      // Attempt reconnection after 5 seconds
      setTimeout(() => {
        connectToRealData()
      }, 5000)
    }

    eventSourceRef.current = eventSource
    setIsConnected(true)
  }, [pair, maxPoints])

  useEffect(() => {
    if (useRealData) {
      connectToRealData()
    }

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
        eventSourceRef.current = null
      }
    }
  }, [useRealData, connectToRealData])

  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
      setIsConnected(false)
    }
  }, [])

  return {
    series,
    isConnected,
    error,
    lastUpdate: lastUpdateRef.current,
    disconnect,
    dataPoints: series.data.length,
  }
}
