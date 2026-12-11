import { FONTS, fontStack } from '@shared/fonts'

/** A font variable: Forge's fonts by kind, the current one if it isn't one of them, and Other…. */
export function StyleFontSelect({
  value,
  label,
  set,
  onOther
}: {
  value: string
  label: React.JSX.Element
  set: (x: string, wait?: number) => void
  /** Other…: type the font stack instead. */
  onOther: () => void
}): React.JSX.Element {
  const current = /^["']?([^"',]+)/.exec(value)?.[1]?.trim() ?? ''
  const known = FONTS.some((f) => f.family === current)
  const groups: [string, typeof FONTS][] = [
    ['Sans', FONTS.filter((f) => f.kind === 'sans')],
    ['Display', FONTS.filter((f) => f.kind === 'display')],
    ['Serif', FONTS.filter((f) => f.kind === 'serif')],
    ['Mono', FONTS.filter((f) => f.kind === 'mono')]
  ]
  return (
    <label className="art-var" title={value}>
      {label}
      <select
        className="input"
        value={current}
        style={{ fontFamily: value }}
        onChange={(e) => {
          if (e.target.value === '__other') return onOther()
          set(fontStack(e.target.value), 0)
        }}
      >
        {!known && current && <option value={current}>{current}</option>}
        {groups.map(([g, list]) => (
          <optgroup key={g} label={g}>
            {list.map((f) => (
              <option key={f.family} value={f.family}>
                {f.family}
              </option>
            ))}
          </optgroup>
        ))}
        <option value="__other">Other…</option>
      </select>
    </label>
  )
}
