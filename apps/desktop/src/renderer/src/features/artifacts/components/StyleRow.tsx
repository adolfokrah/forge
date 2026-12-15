import { Input } from '@renderer/components/ui/input'
import { cn } from '@renderer/lib/cn'
import { FIELD } from '../lib/classes'
import { splitSize, toHex } from '../lib/style-value'
import type { StyleVar } from '../types'
import { useStyleRow } from '../hooks/useStyleRow'
import { StyleFontSelect } from './StyleFontSelect'
import { StyleSizeInput } from './StyleSizeInput'
import { StyleVarName } from './StyleVarName'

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
  if (v.kind === 'font' && !other)
    return <StyleFontSelect v={v} value={value} set={set} onOther={() => setOther(true)} />
  // Sizes: a number with its unit, stepped with the arrows.
  const size = v.kind === 'size' ? splitSize(value) : null
  if (size) return <StyleSizeInput v={v} size={size} set={set} />
  const hex = v.kind === 'colour' ? toHex(value) : null
  return (
    <label className="flex items-center gap-2" title={v.name}>
      {v.kind === 'colour' && (
        <span
          className="relative size-[22px] shrink-0 overflow-hidden rounded-[6px] border border-line"
          style={{ background: value }}
        >
          {hex && (
            <input
              type="color"
              value={hex}
              aria-label={`${v.name} colour`}
              className="absolute -inset-1 size-[30px] cursor-pointer opacity-0"
              onChange={(e) => set(e.target.value, 200)}
            />
          )}
        </span>
      )}
      <StyleVarName v={v} />
      <Input
        className={cn(FIELD, 'w-[118px] shrink-0')}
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
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
      />
    </label>
  )
}
