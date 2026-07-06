// Renders a small piece of custom SVG art — signature industrial motif
// Gear + tachometer-styled halo around the brand glyph.
export function GarageArt({ width = 220, height = 140 }) {
  return (
    <svg viewBox="0 0 220 140" width={width} height={height} style={{ display: 'block' }} aria-hidden>
      <defs>
        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e8ff3a" stopOpacity="0.3" />
          <stop offset="60%" stopColor="#e8ff3a" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#e8ff3a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="110" cy="70" r="65" fill="url(#halo)" />

      {/* Big gear */}
      <g transform="translate(110 70)">
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 360) / 12
          return (
            <rect
              key={i}
              x="-3" y="-58" width="6" height="10"
              fill="#e8ff3a"
              transform={`rotate(${angle})`}
              opacity="0.85"
            />
          )
        })}
        <circle r="42" fill="none" stroke="#e8ff3a" strokeWidth="2" />
        <circle r="32" fill="none" stroke="#e8ff3a" strokeWidth="1" opacity="0.4" />
        <circle r="10" fill="#1a1d24" stroke="#e8ff3a" strokeWidth="2" />
        <circle r="3" fill="#e8ff3a" />
      </g>

      {/* Small gear bottom right */}
      <g transform="translate(178 102)">
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * 360) / 8
          return (
            <rect
              key={i}
              x="-2" y="-22" width="4" height="6"
              fill="#e8e4d8"
              transform={`rotate(${angle})`}
              opacity="0.6"
            />
          )
        })}
        <circle r="15" fill="none" stroke="#e8e4d8" strokeWidth="1.5" opacity="0.6" />
        <circle r="3" fill="#e8e4d8" opacity="0.6" />
      </g>

      {/* Wrench silhouette top left */}
      <g transform="translate(40 40) rotate(-25)" opacity="0.35">
        <path d="M0 0 L30 0 L34 4 L30 8 L4 8 L4 14 L-2 14 L-2 0 Z" fill="#e8e4d8" />
        <circle cx="-6" cy="7" r="8" fill="none" stroke="#e8e4d8" strokeWidth="2" />
      </g>
    </svg>
  )
}
