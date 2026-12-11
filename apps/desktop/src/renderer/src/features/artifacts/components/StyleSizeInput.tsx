import type { StyleVar } from '../types'

/** A size variable: a number with its unit, stepped with the arrows. */
export function StyleSizeInput({
  v,
  m,
  label,
  set
}: {
  v: StyleVar
  /** The value split into its number (1) and unit (2). */
  m: RegExpExecArray
  label: React.JSX.Element
  set: (x: string, wait?: number) => void
}): React.JSX.Element {
  const unit = m[2] ?? ''
  return (
    <label className="art-var" title={v.name}>
      {label}
      <span className="art-num">
        <input
          className="input"
          type="number"
          value={m[1]}
          step={unit === 'rem' || unit === 'em' ? 0.125 : 1}
          onChange={(e) => e.target.value !== '' && set(`${e.target.value}${unit}`)}
          onKeyDown={(e) => e.stopPropagation()}
        />
        <select
          className="input art-unit"
          value={unit}
          aria-label={`${v.name} unit`}
          onChange={(e) => {
            const to = e.target.value
            const n = Number(m[1])
            // px, rem and em convert (16px = 1rem), so the size stays the same.
            const px = unit === 'rem' || unit === 'em' ? n * 16 : n
            const next =
              (unit === 'px' || unit === 'rem' || unit === 'em') &&
              (to === 'px' || to === 'rem' || to === 'em')
                ? to === 'px'
                  ? Math.round(px)
                  : Math.round((px / 16) * 1000) / 1000
                : n
            set(`${next}${to}`, 0)
          }}
        >
          {(['px', 'rem', 'em', '%', 'vw', 'ch'] as const).map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
          {unit && !['px', 'rem', 'em', '%', 'vw', 'ch'].includes(unit) && (
            <option value={unit}>{unit}</option>
          )}
        </select>
      </span>
    </label>
  )
}
