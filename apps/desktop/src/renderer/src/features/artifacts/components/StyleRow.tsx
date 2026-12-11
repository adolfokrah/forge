import type { StyleVar } from '../types'
import { useStyleRow } from '../hooks/useStyleRow'
import { StyleFontSelect } from './StyleFontSelect'
import { StyleSizeInput } from './StyleSizeInput'

/** One style variable: a colour picker, a font list, a size with its unit, or plain text. */
export function StyleRow({
  v,
  onChange,
  onLive
}: {
  v: StyleVar
  onChange: (value: string, wait?: number) => void
  /** Shows a value in every frame at once, before it's saved. */
  onLive: (value: string) => void
}): React.JSX.Element {
  const { draft, setDraft, other, setOther, value, set } = useStyleRow(v, onChange, onLive)
  const label = (
    <span className="art-var-name">
      {v.name.replace(/^--/, '')}
      {v.note && <small>{v.note}</small>}
    </span>
  )
  const text = (
    <input
      className="input"
      value={value}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (draft !== null && draft !== v.value) {
          onLive(draft)
          onChange(draft, 0)
        }
        setDraft(null)
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
      }}
    />
  )

  if (v.kind === 'colour') {
    const hex = /^#[0-9a-f]{6}$/i.test(value)
      ? value
      : /^#[0-9a-f]{3}$/i.test(value)
        ? '#' + value.slice(1).replace(/./g, (c) => c + c)
        : null
    return (
      <label className="art-var" title={v.name}>
        <span className="art-swatch" style={{ background: value }}>
          {hex && (
            <input
              type="color"
              value={hex}
              aria-label={`${v.name} colour`}
              onChange={(e) => set(e.target.value, 200)}
            />
          )}
        </span>
        {label}
        {text}
      </label>
    )
  }

  if (v.kind === 'font' && !other)
    return <StyleFontSelect value={value} label={label} set={set} onOther={() => setOther(true)} />

  // Sizes: a number with its unit, stepped with the arrows.
  const m = /^(-?\d*\.?\d+)(px|rem|em|%|vw|vh|ch)?$/.exec(value)
  if (v.kind === 'size' && m) return <StyleSizeInput v={v} m={m} label={label} set={set} />

  return (
    <label className="art-var" title={v.name}>
      {label}
      {text}
    </label>
  )
}
