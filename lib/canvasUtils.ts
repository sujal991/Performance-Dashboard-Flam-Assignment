// Canvas rendering utilities for high-performance charts

export class CanvasRenderer {
  constructor(private ctx: CanvasRenderingContext2D) {}

  // Clear canvas efficiently
  clear(width: number, height: number, bgColor = "transparent") {
    if (bgColor !== "transparent") {
      this.ctx.fillStyle = bgColor
      this.ctx.fillRect(0, 0, width, height)
    } else {
      this.ctx.clearRect(0, 0, width, height)
    }
  }

  // Draw grid lines
  drawGrid(width: number, height: number, gridX: number, gridY: number, color = "#e5e7eb") {
    this.ctx.strokeStyle = color
    this.ctx.lineWidth = 1

    // Vertical lines
    for (let x = 0; x < width; x += gridX) {
      this.ctx.beginPath()
      this.ctx.moveTo(x, 0)
      this.ctx.lineTo(x, height)
      this.ctx.stroke()
    }

    // Horizontal lines
    for (let y = 0; y < height; y += gridY) {
      this.ctx.beginPath()
      this.ctx.moveTo(0, y)
      this.ctx.lineTo(width, y)
      this.ctx.stroke()
    }
  }

  // Draw line chart
  drawLine(points: Array<[number, number]>, color: string, lineWidth = 2, filled = false) {
    if (points.length < 2) return

    this.ctx.strokeStyle = color
    this.ctx.lineWidth = lineWidth
    this.ctx.lineCap = "round"
    this.ctx.lineJoin = "round"

    this.ctx.beginPath()
    this.ctx.moveTo(points[0][0], points[0][1])

    for (let i = 1; i < points.length; i++) {
      this.ctx.lineTo(points[i][0], points[i][1])
    }

    this.ctx.stroke()

    // Fill area under line
    if (filled) {
      this.ctx.fillStyle = color.replace(")", ", 0.1)").replace("rgb", "rgba")
      this.ctx.lineTo(points[points.length - 1][0], 0)
      this.ctx.lineTo(points[0][0], 0)
      this.ctx.fill()
    }
  }

  // Draw circle/point
  drawPoint(x: number, y: number, radius: number, color: string, fill = true) {
    this.ctx.fillStyle = color
    this.ctx.strokeStyle = color

    this.ctx.beginPath()
    this.ctx.arc(x, y, radius, 0, Math.PI * 2)

    if (fill) {
      this.ctx.fill()
    } else {
      this.ctx.stroke()
    }
  }

  // Draw bar
  drawBar(x: number, y: number, width: number, height: number, color: string) {
    this.ctx.fillStyle = color
    this.ctx.fillRect(x, y, width, height)
  }

  // Draw text
  drawText(text: string, x: number, y: number, color = "#000", fontSize = 12, align: CanvasTextAlign = "left") {
    this.ctx.fillStyle = color
    this.ctx.font = `${fontSize}px 'Geist', -apple-system, sans-serif`
    this.ctx.textAlign = align
    this.ctx.textBaseline = "middle"
    this.ctx.fillText(text, x, y)
  }

  // Scale data to canvas coordinates
  scalePoint(
    value: number,
    minValue: number,
    maxValue: number,
    width: number,
    height: number,
    index: number,
    totalPoints: number,
    padding: { left: number; right: number; top: number; bottom: number },
  ): [number, number] {
    const range = maxValue - minValue || 1
    const x = padding.left + (index / (totalPoints - 1 || 1)) * (width - padding.left - padding.right)
    const y = height - padding.bottom - ((value - minValue) / range) * (height - padding.top - padding.bottom)
    return [x, y]
  }
}
