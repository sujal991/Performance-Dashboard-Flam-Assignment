// Performance monitoring and optimization utilities

export class PerformanceMonitor {
  private frameCount = 0
  private lastTime = performance.now()
  private fps = 0
  private fpsHistory: number[] = []
  private maxHistorySize = 60

  updateFPS(): number {
    const now = performance.now()
    this.frameCount++

    const elapsed = now - this.lastTime
    if (elapsed >= 1000) {
      this.fps = this.frameCount
      this.fpsHistory.push(this.fps)
      if (this.fpsHistory.length > this.maxHistorySize) {
        this.fpsHistory.shift()
      }
      this.frameCount = 0
      this.lastTime = now
    }

    return this.fps
  }

  getAverageFPS(): number {
    if (this.fpsHistory.length === 0) return 0
    const sum = this.fpsHistory.reduce((a, b) => a + b, 0)
    return sum / this.fpsHistory.length
  }

  getFPSHistory(): number[] {
    return [...this.fpsHistory]
  }

  getMemoryUsage(): number {
    if (performance.memory) {
      return Math.round(performance.memory.usedJSHeapSize / 1048576)
    }
    return 0
  }
}

// Debounce function for performance
export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Throttle function for performance
export function throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return function (this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

// Request animation frame wrapper
export function measurePerformance<T>(callback: () => T): [T, number] {
  const start = performance.now()
  const result = callback()
  const duration = performance.now() - start
  return [result, duration]
}
