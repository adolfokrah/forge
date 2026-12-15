import { FONTS, fontStack } from '@shared/fonts'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select'
import { cn } from '@renderer/lib/cn'
import { SELECT } from '../lib/classes'
import { FONT_KINDS } from '../lib/constants'
import { firstFont } from '../lib/style-value'
import type { StyleVar } from '../types'
import { StyleVarName } from './StyleVarName'

/** A font variable: Forge's fonts by kind, the current one if it isn't one of them, and Other…. */
export function StyleFontSelect({
  v,
  value,
  set,
  onOther
}: {
  v: StyleVar
  value: string
  set: (x: string, wait?: number) => void
  /** Other…: type the font stack instead. */
  onOther: () => void
}): React.JSX.Element {
  const current = firstFont(value)
  const known = FONTS.some((f) => f.family === current)
  return (
    <label className="flex items-center gap-2" title={value}>
      <StyleVarName v={v} />
      <Select
        value={current}
        onValueChange={(x) => (x === '__other' ? onOther() : set(fontStack(x), 0))}
      >
        <SelectTrigger className={cn(SELECT, 'w-[118px] shrink-0')} style={{ fontFamily: value }}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {!known && current && <SelectItem value={current}>{current}</SelectItem>}
          {FONT_KINDS.map(([label, kind]) => (
            <SelectGroup key={kind}>
              <SelectLabel>{label}</SelectLabel>
              {FONTS.filter((f) => f.kind === kind).map((f) => (
                <SelectItem
                  key={f.family}
                  value={f.family}
                  style={{ fontFamily: fontStack(f.family) }}
                >
                  {f.family}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
          <SelectSeparator />
          <SelectItem value="__other">Other…</SelectItem>
        </SelectContent>
      </Select>
    </label>
  )
}
