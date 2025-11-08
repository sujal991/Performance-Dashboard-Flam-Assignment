"use client"

import { useMemo } from "react"

export interface VirtualizationConfig {
  itemHeight: number
  containerHeight: number
  overscan?: number
}

export interface VirtualizationResult {
  visibleStartIndex: number
  visibleEndIndex: number
  offsetY: number
  totalHeight: number
}

export const useVirtualization = (
  itemCount: number,
  scrollTop: number,
  config: VirtualizationConfig,
): VirtualizationResult => {
  const { itemHeight, containerHeight, overscan = 3 } = config

  const result = useMemo(() => {
    const visibleStartIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
    const visibleEndIndex = Math.min(itemCount, Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan)
    const offsetY = visibleStartIndex * itemHeight
    const totalHeight = itemCount * itemHeight

    return {
      visibleStartIndex,
      visibleEndIndex,
      offsetY,
      totalHeight,
    }
  }, [itemCount, scrollTop, itemHeight, containerHeight, overscan])

  return result
}
