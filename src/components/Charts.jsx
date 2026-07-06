// Tiny inline SVG bar chart — no chart library
// data: [{ label, value, color? }], max: optional override

export function BarChart({ data, height = 160, color = 'var(--c-acid)', valuePrefix = '', valueSuffix = '' }) {
  const max = Math.max(1, ...data.map(d => d.value))
  const barWidth = 100 / Math.max(1, data.length)
  return (
    <div style={{ position: 'relative', height, padding: '8px 0 24px' }}>
      <svg viewBox={`0 0 100 ${height - 24}`} preserveAspectRatio="none" style={{ width: '100%', height: height - 24, display: 'block' }} role="img">
        {/* horizontal gridlines */}
        {[0.25, 0.5, 0.75].map(p => (
          <line key={p} x1="0" x2="100" y1={(1 - p) * 100} y2={(1 - p) * 100} stroke="var(--border-soft)" strokeWidth="0.2" vectorEffect="non-scaling-stroke" />
        ))}
        {data.map((d, i) => {
          const h = (d.value / max) * 100
          const x = i * barWidth + barWidth * 0.18
          const w = barWidth * 0.64
          const y = 100 - h
          return (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill={d.color || color} opacity="0.85" rx="0.5" />
            </g>
          )
        })}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', pointerEvents: 'none' }}>
        {data.map((d, i) => (
          <div key={i} style={{ width: `${barWidth}%`, textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--txt-faint)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {d.label}
          </div>
        ))}
      </div>
    </div>
  )
}

export function DonutChart({ segments, size = 120, thickness = 14, centerLabel, centerValue }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="var(--bg-elevated)" strokeWidth={thickness} />
        {segments.map((s, i) => {
          const length = (s.value / total) * circumference
          const seg = (
            <circle
              key={i}
              cx={size/2} cy={size/2} r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth={thickness}
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={-offset}
            />
          )
          offset += length
          return seg
        })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <div>
          {centerValue && <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, lineHeight: 1 }}>{centerValue}</div>}
          {centerLabel && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--txt-faint)', marginTop: 4 }}>{centerLabel}</div>}
        </div>
      </div>
    </div>
  )
}
