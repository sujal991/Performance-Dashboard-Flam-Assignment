# High-Performance Data Visualization Dashboard

A production-ready real-time dashboard built with Next.js 14+ that smoothly renders and updates 10,000+ data points at 60fps.

## Features

- **Multiple Chart Types**: Line charts, bar charts, scatter plots, and heatmaps
- **Real-time Updates**: New data arrives every 100ms with seamless streaming
- **Interactive Controls**: Time range selection, data filtering, aggregation options
- **Virtual Scrolling**: Handle massive datasets in data tables without UI freezing
- **Performance Monitoring**: Live FPS counter, memory usage display, render time tracking
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Stress Testing**: Built-in controls to test dashboard with 10,000+ points
- **Canvas Rendering**: Hybrid canvas + SVG approach for maximum performance

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Rendering**: Canvas API (custom chart implementations)
- **State Management**: React hooks with Context
- **Styling**: Tailwind CSS v4
- **Performance**: Memoization, lazy rendering, virtual scrolling

## Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

\`\`\`bash
# Clone and install
npm install

# Start development server
npm run dev

# Build for production
npm run build
npm run start
\`\`\`

Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard) in your browser.

## Performance Testing

### Load Testing

1. **Adjust Data Load Slider**: Range from 100 to 10,000 data points
2. **Monitor Metrics**: Watch FPS, memory, and render time in real-time
3. **Stress Test Mode**: Click "Start Stress Test" to instantly load 10,000 points

### Browser DevTools

1. Open Chrome DevTools (F12)
2. Go to Performance tab
3. Record while using dashboard
4. Check for:
   - Frame rate (should stay near 60fps)
   - Long tasks (should be < 50ms)
   - Memory usage (should remain stable)

### Benchmarking Script

\`\`\`bash
# Generate performance report (coming soon)
npm run benchmark
\`\`\`

## Architecture

### Components

- **LineChart**: Efficient line graph with point sampling for large datasets
- **BarChart**: Aggregated bar visualization with data bucketing
- **ScatterPlot**: 2D visualization with intelligent point sampling
- **Heatmap**: Density-based heatmap with color intensity mapping

### Hooks

- **useDataStream**: Manages real-time data generation and streaming
- **usePerformanceMonitor**: Tracks FPS, memory, and render metrics
- **useVirtualization**: Handles virtual scrolling calculations

### Utilities

- **DataGenerator**: Generates realistic time-series data with trends
- **CanvasRenderer**: High-level canvas drawing API
- **PerformanceUtils**: Debounce, throttle, and measurement functions

## Performance Optimizations

### React Optimizations

- **Memoization**: Heavy use of `useMemo` for expensive calculations
- **Lazy Rendering**: Components only update when dependencies change
- **React.memo**: Wrapped components to prevent unnecessary re-renders
- **Concurrent Rendering**: Leverages React's concurrent features for non-blocking updates

### Canvas Optimizations

- **Efficient Rendering**: Only render visible regions
- **Point Sampling**: Reduce drawn points proportionally to dataset size
- **Batch Operations**: Group drawing commands for faster execution
- **OffscreenCanvas**: Pre-calculate scaling without main thread

### Data Optimizations

- **Virtual Scrolling**: Table only renders visible rows (50-100 instead of 10,000+)
- **Memory Pruning**: Automatically removes old data points beyond threshold
- **Data Aggregation**: Bucket data into time periods to reduce point count
- **Efficient Structures**: Use arrays/maps instead of deeply nested objects

### Next.js Optimizations

- **App Router**: Modern routing with server/client component split
- **Dynamic Imports**: Lazy load heavy components if needed
- **Code Splitting**: Automatic bundle optimization

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile Safari 14+ (with reduced data load)

## Performance Targets

- **60 FPS**: Maintained during real-time updates with 10,000+ points
- **< 100ms Response Time**: Interactions feel snappy and responsive
- **Stable Memory**: No memory leaks over extended usage
- **< 200MB Heap**: Typical memory footprint with 10k points

## Development

### Project Structure

\`\`\`
src/
├── app/
│   ├── dashboard/
│   │   ├── page.tsx          # Main dashboard page
│   │   └── layout.tsx         # Layout wrapper
│   ├── globals.css            # Global styles and theme
│   └── layout.tsx             # Root layout
├── components/
│   ├── charts/
│   │   ├── LineChart.tsx
│   │   ├── BarChart.tsx
│   │   ├── ScatterPlot.tsx
│   │   └── Heatmap.tsx
│   ├── controls/
│   │   ├── FilterPanel.tsx
│   │   └── TimeRangeSelector.tsx
│   └── ui/
│       ├── DataTable.tsx
│       └── PerformanceMonitor.tsx
├── hooks/
│   ├── useDataStream.ts
│   ├── usePerformanceMonitor.ts
│   └── useVirtualization.ts
└── lib/
    ├── types.ts               # TypeScript interfaces
    ├── dataGenerator.ts       # Data generation logic
    ├── canvasUtils.ts         # Canvas rendering utilities
    └── performanceUtils.ts    # Performance monitoring
\`\`\`

### Key Files

- **lib/types.ts**: Core TypeScript interfaces (DataPoint, SeriesData, FilterOptions)
- **lib/dataGenerator.ts**: DataGenerator class with trend simulation and batching
- **lib/canvasUtils.ts**: CanvasRenderer for efficient drawing operations
- **hooks/useDataStream.ts**: Manages real-time data streaming at 100ms intervals
- **app/dashboard/page.tsx**: Main dashboard orchestrating all components

## Troubleshooting

### Low FPS on Mobile

1. Reduce data load slider to 2,000 points or less
2. Dashboard automatically adjusts on mobile (see responsive design)
3. Disable heatmap on mobile for additional performance

### High Memory Usage

1. Reduce data load using slider
2. Memory should stabilize after initial load
3. Check browser memory in DevTools

### Charts Not Updating

1. Verify useDataStream is running (check console logs)
2. Check if stress test is enabled
3. Try resetting data load slider

## Future Enhancements

- [ ] Web Workers for data processing
- [ ] IndexedDB for historical data storage
- [ ] Export to CSV/JSON
- [ ] Custom aggregation functions
- [ ] WebGL rendering for 100k+ points
- [ ] Real data source integration (WebSocket API)

## License

MIT

## Contributing

This is a reference implementation for high-performance React dashboards. Feel free to fork and adapt for your needs!
