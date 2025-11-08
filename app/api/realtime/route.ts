import { type NextRequest, NextResponse } from "next/server"

interface CoinbaseMessage {
  type: string
  price?: string
  time?: string
  product_id?: string
}

// In-memory store for WebSocket connections and data
const connections = new Map<string, WebSocket>()
const dataBuffer = new Map<string, any[]>()

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const pair = searchParams.get("pair") || "BTC-USD"

  // Return real-time data via EventSource (SSE)
  const stream = new ReadableStream({
    start(controller) {
      // Initialize data buffer if needed
      if (!dataBuffer.has(pair)) {
        dataBuffer.set(pair, [])
      }

      const ws = new WebSocket("wss://ws-feed.exchange.coinbase.com")

      ws.onopen = () => {
        console.log(`[v0] WebSocket connected for ${pair}`)
        ws.send(
          JSON.stringify({
            type: "subscribe",
            channels: [
              {
                name: "ticker",
                product_ids: [pair],
              },
            ],
          }),
        )
      }

      ws.onmessage = (event) => {
        try {
          const message: CoinbaseMessage = JSON.parse(event.data)

          // Only process ticker updates
          if (message.type === "ticker" && message.price && message.time) {
            const dataPoint = {
              timestamp: new Date(message.time).getTime(),
              value: Number.parseFloat(message.price),
              category: pair,
            }

            // Keep last 1000 points in memory
            const buffer = dataBuffer.get(pair) || []
            buffer.push(dataPoint)
            if (buffer.length > 1000) {
              buffer.shift()
            }
            dataBuffer.set(pair, buffer)

            // Send data to client via SSE
            controller.enqueue(`data: ${JSON.stringify(dataPoint)}\n\n`)
          }
        } catch (error) {
          console.error("[v0] Error processing Coinbase message:", error)
        }
      }

      ws.onerror = (error) => {
        console.error("[v0] WebSocket error:", error)
        controller.error(error)
      }

      ws.onclose = () => {
        console.log("[v0] WebSocket closed")
        controller.close()
      }

      // Store connection
      connections.set(pair, ws)

      // Return cleanup function
      return () => {
        ws.close()
        connections.delete(pair)
      }
    },
  })

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}

export async function POST(request: NextRequest) {
  const { pair = "BTC-USD" } = await request.json()
  const buffer = dataBuffer.get(pair) || []

  return NextResponse.json({
    pair,
    data: buffer.slice(-100), // Return last 100 points
    timestamp: Date.now(),
  })
}
