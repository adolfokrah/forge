import { CaretRight } from '@phosphor-icons/react'
import { useState } from 'react'
import type { MockItem, MockTab, StradaPageId } from '../../content/app-mock'
import { MockMessage } from './MockMessage'

/** "Worked for 48s ›": a finished reply's work, folded like the app's; clicking opens it. */
export function MockWorked({
  time,
  items,
  onOpen
}: {
  time: string
  items: MockItem[]
  onOpen: (tab: MockTab, page?: StradaPageId) => void
}): React.JSX.Element {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-[14px]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-fit items-center gap-2 text-(--am-faint) tabular-nums hover:text-(--am-paper)"
      >
        Worked for {time}
        <CaretRight className={`size-[15px] transition-transform motion-reduce:transition-none ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && items.map((item, i) => <MockMessage key={i} item={item} onOpen={onOpen} />)}
    </div>
  )
}
