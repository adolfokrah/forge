import type { ArtifactFrame } from '@shared/models'
import type { Sketch } from '../types'

/** The drawing over a frame: its lines and labels, and a dashed box round the one picked. */
export function SketchLayer({
  f,
  sketch,
  mark,
  z
}: {
  f: ArtifactFrame
  sketch: Sketch
  mark: number | null
  /** The board's zoom (the selection box keeps its size on screen). */
  z: number
}): React.JSX.Element {
  return (
    <svg
      className="absolute inset-0 z-[4] overflow-visible"
      viewBox={`0 0 ${f.w} ${f.h}`}
      width={f.w}
      height={f.h}
    >
      {sketch.strokes.map((st, i) =>
        st.kind === 'text' ? (
          <text
            key={i}
            x={st.pts[0][0]}
            y={st.pts[0][1]}
            fill={st.color}
            fontSize={st.size}
            fontFamily="'Comic Sans MS', 'Marker Felt', 'Segoe Print', sans-serif"
            dominantBaseline="hanging"
          >
            {st.text}
          </text>
        ) : (
          <polyline
            key={i}
            points={st.pts.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke={st.color}
            strokeWidth={st.size}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )
      )}
      {mark !== null &&
        sketch.strokes[mark] &&
        (() => {
          const m = sketch.strokes[mark]
          const xs = m.pts.map((p) => p[0]),
            ys = m.pts.map((p) => p[1])
          const pad = 8 / z
          const x0 = Math.min(...xs) - pad,
            y0 = Math.min(...ys) - pad
          const x1 =
            m.kind === 'text' ? xs[0] + m.text.length * m.size * 0.6 + pad : Math.max(...xs) + pad
          const y1 = m.kind === 'text' ? ys[0] + m.size * 1.3 + pad : Math.max(...ys) + pad
          return (
            <rect
              x={x0}
              y={y0}
              width={x1 - x0}
              height={y1 - y0}
              fill="none"
              stroke="var(--brand)"
              strokeWidth={1.5 / z}
              strokeDasharray={`${5 / z} ${4 / z}`}
            />
          )
        })()}
    </svg>
  )
}
