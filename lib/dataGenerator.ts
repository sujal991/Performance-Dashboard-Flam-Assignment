// High-performance data generation for simulating real-time data

import type { DataPoint, SeriesData, AggregatedData } from "./types"

export class DataGenerator {
  private baseTime: number
  private series: Map<string, DataPoint[]> = new Map()
  private trend: Map<string, number> = new Map()

  constructor(numSeries = 4) {
    this.baseTime = Date.now()
    this.initializeSeries(numSeries)
  }

  private initializeSeries(numSeries: number) {
    const colors = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b"]
    for (let i = 0; i < numSeries; i++) {
      const seriesId = `series-${i}`
      this.series.set(seriesId, [])
      this.trend.set(seriesId, Math.random() * 2 - 1)
    }
  }

  generateBatch(seriesId: string, count: number, interval = 100): DataPoint[] {
    const data: DataPoint[] = []
    const currentData = this.series.get(seriesId) || []
    const lastPoint = currentData[currentData.length - 1]
    let lastValue = lastPoint?.value || Math.random() * 100
    let lastTime = lastPoint?.timestamp || this.baseTime

    for (let i = 0; i < count; i++) {
      lastTime += interval
      const trend = this.trend.get(seriesId) || 0
      const noise = (Math.random() - 0.5) * 10
      const momentum = trend * 0.1
      lastValue = Math.max(0, Math.min(100, lastValue + momentum + noise))

      if (Math.random() < 0.02) {
        this.trend.set(seriesId, Math.random() * 2 - 1)
      }

      data.push({
        timestamp: lastTime,
        value: lastValue,
        category: seriesId,
      })
    }

    this.series.set(seriesId, [...currentData, ...data])
    return data
  }

  // Get all data for a series
  getSeries(seriesId: string): DataPoint[] {
    return this.series.get(seriesId) || []
  }

  // Get all series
  getAllSeries(): SeriesData[] {
    const colors = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b"]
    const result: SeriesData[] = []

    let index = 0
    this.series.forEach((data, id) => {
      result.push({
        id,
        label: `Series ${index + 1}`,
        data,
        color: colors[index % colors.length],
      })
      index++
    })

    return result
  }

  // Clear old data points (keep last N)
  pruneData(seriesId: string, keepLast = 10000) {
    const data = this.series.get(seriesId)
    if (data && data.length > keepLast) {
      this.series.set(seriesId, data.slice(-keepLast))
    }
  }
}

// Aggregation utilities
export function aggregateData(
  data: DataPoint[],
  interval: number,
  aggregationType: "avg" | "sum" | "min" | "max" = "avg",
): AggregatedData[] {
  if (data.length === 0) return []

  const aggregated = new Map<number, DataPoint[]>()

  data.forEach((point) => {
    const bucket = Math.floor(point.timestamp / interval) * interval
    if (!aggregated.has(bucket)) {
      aggregated.set(bucket, [])
    }
    aggregated.get(bucket)!.push(point)
  })

  const result: AggregatedData[] = []
  const buckets = Array.from(aggregated.keys()).sort((a, b) => a - b)

  buckets.forEach((bucket) => {
    const points = aggregated.get(bucket)!
    const values = points.map((p) => p.value)
    const sum = values.reduce((a, b) => a + b, 0)
    const avg = sum / values.length

    result.push({
      timestamp: bucket,
      min: Math.min(...values),
      max: Math.max(...values),
      avg,
      count: values.length,
    })
  })

  return result
}
