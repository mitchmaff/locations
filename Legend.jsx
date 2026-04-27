import { SPAN_COLORS, PEOPLE } from '../lib/supabase'

export function Legend({ spans }) {
  // Derive actually-used colors from current spans
  const usedColors = [...new Set(spans.map(s => s.color))]

  // Build a legend from the spans themselves, grouping by color
  const colorGroups = {}
  for (const span of spans) {
    if (!colorGroups[span.color]) {
      colorGroups[span.color] = new Set()
    }
    span.people?.forEach(p => colorGroups[span.color].add(p))
  }

  if (Object.keys(colorGroups).length === 0) return null

  return (
    <div className="legend">
      <p className="legend-title">Legend</p>
      {Object.entries(colorGroups).map(([color, people]) => (
        <div key={color} className="legend-item">
          <div className="legend-swatch" style={{ background: color }} />
          <span>{[...people].join(', ')}</span>
        </div>
      ))}
    </div>
  )
}
