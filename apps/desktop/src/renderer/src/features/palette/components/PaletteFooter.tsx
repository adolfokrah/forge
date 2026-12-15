import { Kbd } from '@renderer/components/ui/kbd'
import { KEY } from '../lib/classes'

/** The keys that move and run, and what the palette searches. */
export function PaletteFooter(): React.JSX.Element {
  return (
    <div className="mt-2 flex items-center gap-[14px] border-t border-line px-4 py-2.5 text-[12.5px] text-text-faint">
      <span className="flex items-center gap-0.5">
        <Kbd className={KEY}>↑</Kbd>
        <Kbd className={KEY}>↓</Kbd>
        <span className="ml-1">move</span>
      </span>
      <span className="flex items-center gap-0.5">
        <Kbd className={KEY}>↵</Kbd>
        <span className="ml-1">run</span>
      </span>
      <span className="flex-1" />
      <span>Search projects and commands</span>
    </div>
  )
}
