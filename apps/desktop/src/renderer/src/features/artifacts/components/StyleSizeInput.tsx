import { Input } from '@renderer/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select'
import { cn } from '@renderer/lib/cn'
import { FIELD, SELECT } from '../lib/classes'
import { SIZE_UNITS, convertSize } from '../lib/style-value'
import type { StyleVar } from '../types'
import { StyleVarName } from './StyleVarName'

/** A size variable: a number with its unit, stepped with the arrows. */
export function StyleSizeInput({
  v,
  size,
  set
}: {
  v: StyleVar
  /** The value split into its number and unit. */
  size: { n: string; unit: string }
  set: (x: string, wait?: number) => void
}): React.JSX.Element {
  const { n, unit } = size
  const units: string[] = [
    ...SIZE_UNITS,
    ...(unit && !(SIZE_UNITS as readonly string[]).includes(unit) ? [unit] : [])
  ]
  return (
    <label className="flex items-center gap-2" title={v.name}>
      <StyleVarName v={v} />
      <span className="flex w-[118px] shrink-0 gap-1">
        <Input
          className={cn(FIELD, 'min-w-0 flex-1 px-1.5')}
          type="number"
          value={n}
          step={unit === 'rem' || unit === 'em' ? 0.125 : 1}
          onChange={(e) => e.target.value !== '' && set(`${e.target.value}${unit}`)}
          onKeyDown={(e) => e.stopPropagation()}
        />
        <Select
          value={unit || 'px'}
          onValueChange={(to) => set(convertSize(Number(n), unit, to), 0)}
        >
          <SelectTrigger
            aria-label={`${v.name} unit`}
            className={cn(SELECT, 'w-[52px]! gap-0.5 px-1.5')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {units.map((u) => (
              <SelectItem key={u} value={u}>
                {u}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </span>
    </label>
  )
}
