import { CommandItem } from '@renderer/components/ui/command'
import { Kbd, KbdGroup } from '@renderer/components/ui/kbd'
import type { Match } from '../types'
import { labelParts } from '../lib/label-parts'
import { KEY, ROW } from '../lib/classes'
import { PaletteLabel } from './PaletteLabel'

/** One command in the palette: its label with the matched letters marked, and its keys. */
export function PaletteRow({
  match: x,
  onRun
}: {
  match: Match
  onRun: () => void
}): React.JSX.Element {
  const { area, action } = labelParts(x.c.label, x.highlight)
  return (
    <CommandItem value={x.c.id} onSelect={onRun} className={ROW}>
      <PaletteLabel area={area} action={action} />
      {x.c.keys && (
        <KbdGroup className="ml-auto gap-1">
          {x.c.keys.map((k) => (
            <Kbd key={k} className={KEY}>
              {k}
            </Kbd>
          ))}
        </KbdGroup>
      )}
    </CommandItem>
  )
}
