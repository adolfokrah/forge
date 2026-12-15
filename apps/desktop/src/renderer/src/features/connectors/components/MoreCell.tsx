import type { ConnectorInfo } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { Mark } from './Mark'

/** A connector not in the project yet (frames: .grid .cc): logo, name, a line, and Add. */
export function MoreCell({
  c,
  selected,
  onOpen,
  onAdd
}: {
  c: ConnectorInfo
  selected: boolean
  onOpen: () => void
  onAdd: () => void
}): React.JSX.Element {
  return (
    <div
      role="button"
      tabIndex={0}
      data-testid="connector-row"
      aria-current={selected}
      className={cn(
        'group/cell flex cursor-default items-center gap-3 border-b border-line px-1 py-2 outline-none focus-visible:bg-ink-2',
        selected && 'bg-ink-2'
      )}
      onClick={onOpen}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}
    >
      <Mark c={c} />
      <span className="min-w-0 flex-1">
        <b className="block text-[13px] font-medium text-paper">{c.name}</b>
        <small className="block truncate text-[11.5px] leading-[1.45] text-text-faint">
          {c.tagline}
        </small>
      </span>
      <Button
        variant="outline"
        size="xs"
        className="h-[26px] rounded-[8px] px-3 text-[12px] font-normal group-hover/cell:border-transparent group-hover/cell:bg-paper group-hover/cell:text-ink"
        onClick={(e) => {
          e.stopPropagation()
          onAdd()
        }}
      >
        Add
      </Button>
    </div>
  )
}
