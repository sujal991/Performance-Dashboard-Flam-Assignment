"use client"

import { useState, useMemo, useEffect } from "react"
import { LineChart } from "@/components/charts/LineChart"
import { BarChart } from "@/components/charts/BarChart"
import { ScatterPlot } from "@/components/charts/ScatterPlot"
import { Heatmap } from "@/components/charts/Heatmap"
import { FilterPanel } from "@/components/controls/FilterPanel"
import { TimeRangeSelector } from "@/components/controls/TimeRangeSelector"
import { DataSourceToggle } from "@/components/controls/DataSourceToggle"
import { DataTable } from "@/components/ui/DataTable"
import { PerformanceMonitorUI } from "@/components/ui/PerformanceMonitor"
import { useDataStream } from "@/hooks/useDataStream"
import { useCryptoStream } from "@/hooks/useCryptoStream"
import { usePerformanceMonitor } from "@/hooks/usePerformanceMonitor"
import type { FilterOptions, ChartConfig } from "@/lib/types"

const chartConfig: ChartConfig = {
  width: 800,
  height: 400,
  padding: { top: 40, right: 40, bottom: 50, left: 60 },
  gridLines: true,
}

export default function DashboardPage() {
  const [dataLoad, setDataLoad] = useState(1000)
  const [useRealData, setUseRealData] = useState(false)
  const [filters, setFilters] = useState<FilterOptions>({
    timeRange: "live",
    aggregation: "raw",
  })
  const [isMobile, setIsMobile] = useState(false)

  const cryptoData = useCryptoStream({
    pair: "BTC-USD",
    useRealData,
    maxPoints: dataLoad,
  })

  const { series: allSeries, lastUpdate } = useDataStream({
    numSeries: 4,
    updateInterval: 100,
    pointsPerUpdate: Math.max(5, Math.floor(dataLoad / 1000)),
  })

  const { metrics, getAverageFPS } = usePerformanceMonitor()

  const adjustedDataLoad = useMemo(() => {
    return isMobile ? Math.min(dataLoad, 2000) : dataLoad
  }, [dataLoad, isMobile])

  const displaySeries = useMemo(() => {
    if (useRealData && cryptoData.series.data.length > 0) {
      return [cryptoData.series]
    }
    return allSeries.map((s) => ({
      ...s,
      data: s.data.slice(-adjustedDataLoad),
    }))
  }, [useRealData, cryptoData.series, allSeries, adjustedDataLoad])

  const limitedSeries = displaySeries

  const combinedData = useMemo(() => {
    const combined = []
    limitedSeries.forEach((series) => {
      series.data.forEach((point) => {
        combined.push({
          ...point,
          category: series.label,
        })
      })
    })
    return combined.sort((a, b) => b.timestamp - a.timestamp)
  }, [limitedSeries])

  const [windowSize, setWindowSize] = useState({ width: 800, height: 400 })

  useEffect(() => {
    const handleResize = () => {
      const width = Math.min(800, window.innerWidth - 40)
      const isMobileView = window.innerWidth < 768
      setIsMobile(isMobileView)
      setWindowSize({
        width,
        height: isMobileView ? 300 : 400,
      })
    }

    window.addEventListener("resize", handleResize)
    handleResize()

    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const responsiveConfig: ChartConfig = {
    ...chartConfig,
    width: windowSize.width,
    height: windowSize.height,
    padding: isMobile ? { top: 20, right: 20, bottom: 30, left: 40 } : chartConfig.padding,
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-pretty">Performance Dashboard</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-1">
            {useRealData ? "Live Bitcoin prices from Coinbase" : "Simulated data visualization"} with 60fps target on{" "}
            {adjustedDataLoad.toLocaleString()}+ data points
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
        {/* Performance Metrics */}
        <PerformanceMonitorUI metrics={metrics} averageFPS={getAverageFPS()} dataPoints={combinedData.length} />

        {/* Controls and Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Sidebar Controls */}
          <div className="lg:col-span-1 space-y-3 sm:space-y-4">
            <DataSourceToggle
              useRealData={useRealData}
              onToggle={setUseRealData}
              isConnected={cryptoData.isConnected}
              error={cryptoData.error}
            />
            <FilterPanel onFilterChange={setFilters} dataLoad={adjustedDataLoad} onLoadChange={setDataLoad} />
            {!isMobile && <TimeRangeSelector onRangeChange={(start, end) => {}} />}
          </div>

          {/* Charts Grid */}
          <div className="lg:col-span-3 space-y-4 sm:space-y-6">
            {/* Line Charts */}
            <div className={`grid ${isMobile ? "grid-cols-1" : "md:grid-cols-2"} gap-4 sm:gap-6`}>
              {limitedSeries.slice(0, 2).map((series, idx) => (
                <div key={series.id} className="min-h-72 sm:min-h-96">
                  <LineChart
                    data={series.data}
                    color={series.color}
                    config={responsiveConfig}
                    title={isMobile ? series.label : `${series.label} - Line`}
                  />
                </div>
              ))}
            </div>

            {/* Bar and Scatter Charts */}
            <div className={`grid ${isMobile ? "grid-cols-1" : "md:grid-cols-2"} gap-4 sm:gap-6`}>
              <div className="min-h-72 sm:min-h-96">
                <BarChart
                  data={limitedSeries[0]?.data || []}
                  color={limitedSeries[0]?.color || "#3b82f6"}
                  config={responsiveConfig}
                  title={isMobile ? "Aggregation" : "Data Aggregation"}
                  aggregationInterval={5000}
                />
              </div>
              <div className="min-h-72 sm:min-h-96">
                <ScatterPlot
                  data={combinedData}
                  color="#10b981"
                  config={responsiveConfig}
                  title={isMobile ? "Scatter" : "All Series"}
                  pointRadius={isMobile ? 1.5 : 2}
                />
              </div>
            </div>

            {/* Heatmap */}
            {!isMobile && limitedSeries.length > 2 && (
              <div className="min-h-96">
                <Heatmap
                  data={limitedSeries[2]?.data || []}
                  color="#ef4444"
                  config={responsiveConfig}
                  title="Series 3 - Heatmap"
                  gridSize={20}
                />
              </div>
            )}
          </div>
        </div>

        {/* Data Table */}
        <div className="space-y-2">
          <h2 className="text-lg sm:text-xl font-semibold text-foreground">Data Points</h2>
          <DataTable data={combinedData} itemHeight={40} containerHeight={isMobile ? 400 : 600} />
        </div>

        {/* Statistics Footer */}
        <div className="border-t border-border pt-4 sm:pt-6 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm">
          <div>
            <p className="text-muted-foreground">Total Points</p>
            <p className="text-lg sm:text-lg font-semibold text-foreground">{combinedData.length.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Active Series</p>
            <p className="text-lg font-semibold text-foreground">{limitedSeries.length}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Last Update</p>
            <p className="text-lg font-semibold text-foreground text-pretty">
              {new Date(useRealData ? cryptoData.lastUpdate : lastUpdate).toLocaleTimeString()}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Data Source</p>
            <p className="text-lg font-semibold text-foreground capitalize">{useRealData ? "Coinbase" : "Simulated"}</p>
          </div>
        </div>
      </div>
    </main>
  )
}
