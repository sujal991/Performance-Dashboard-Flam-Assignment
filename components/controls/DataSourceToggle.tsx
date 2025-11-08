"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface DataSourceToggleProps {
  useRealData: boolean
  onToggle: (useReal: boolean) => void
  isConnected?: boolean
  error?: string | null
}

export function DataSourceToggle({ useRealData, onToggle, isConnected, error }: DataSourceToggleProps) {
  return (
    <div className="space-y-3 p-4 rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">Data Source</span>
        <div className="flex gap-2">
          <Button
            variant={!useRealData ? "default" : "outline"}
            size="sm"
            onClick={() => onToggle(false)}
            className="text-xs"
          >
            Simulated
          </Button>
          <Button
            variant={useRealData ? "default" : "outline"}
            size="sm"
            onClick={() => onToggle(true)}
            className="text-xs"
          >
            Live BTC
          </Button>
        </div>
      </div>

      {useRealData && (
        <div className="space-y-2">
          {isConnected ? (
            <Badge className="bg-green-600 text-white text-xs">Connected to Coinbase</Badge>
          ) : (
            <Badge className="bg-amber-600 text-white text-xs">Connecting...</Badge>
          )}
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
        </div>
      )}
    </div>
  )
}
