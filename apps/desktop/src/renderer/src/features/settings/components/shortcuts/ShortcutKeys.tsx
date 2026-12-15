import { Fragment } from 'react'
import { Kbd, KbdGroup } from '@renderer/components/ui/kbd'

/** A shortcut's keys as keycaps; several ways are split by a dot. */
export function ShortcutKeys({ keys }: { keys: string[][] }): React.JSX.Element {
  return (
    <KbdGroup className="gap-1">
      {keys.map((combo, i) => (
        <Fragment key={i}>
          {i > 0 && <em className="px-[2px] text-text-faint not-italic">·</em>}
          {combo.map((k) => (
            <Kbd
              key={k}
              className="h-6 min-w-6 rounded-[6px] border border-b-2 border-line bg-ink px-[7px] font-sans text-[11.5px] font-medium text-paper"
            >
              {k}
            </Kbd>
          ))}
        </Fragment>
      ))}
    </KbdGroup>
  )
}
