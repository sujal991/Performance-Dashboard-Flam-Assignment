// Core types for the performance dashboard

export interface DataPoint {
  timestamp: number
  value: number
  category?: string
  x?: number
  y?: number
}

export interface SeriesData {
  id: string
  label: string
  data: DataPoint[]
  color: string
}

export interface ChartConfig {
  width: number
  height: number
  padding: { top: number; right: number; bottom: number; left: number }
  gridLines?: boolean
  animate?: boolean
}

export interface FilterOptions {
  timeRange: "live" | "1h" | "6h" | "24h" | "custom"
  startTime?: number
  endTime?: number
  aggregation: "raw" | "1min" | "5min" | "1hour"
  selectedSeries?: string[]
}

export interface AggregatedData {
  timestamp: number
  min: number
  max: number
  avg: number
  count: number
}

export interface PerformanceMetrics {
  fps: number
  memoryUsageMB: number
  renderTime: number
  updateTime: number
}

export interface HeatmapCell {
  x: number
  y: number
  value: number
  color: string
}
