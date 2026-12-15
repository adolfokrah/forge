import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { statusOf } from '../lib/connector-status'
import { Mark } from './Mark'
import { StatusDot } from './StatusDot'

/** A connector in the project (frames: .added .ar): logo, name, what it does, its state. */
export function AddedRow({
  c,
  selected,
  onOpen
}: {
  c: ConnectorInfo
  selected: boolean
  onOpen: () => void
}): React.JSX.Element {
  const status = statusOf(c)
  return (
    <div
      role="button"
      tabIndex={0}
      data-testid="connector-row"
      aria-current={selected}
      className={cn(
        'flex cursor-default items-center gap-[14px] border-t border-line px-[14px] py-[10px] outline-none first:border-t-0 hover:bg-ink-3 focus-visible:bg-ink-3',
        selected && 'bg-ink-3'
      )}
      onClick={onOpen}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}
    >
      <Mark c={c} />
      <span className="min-w-0 flex-1">
        <b className="block text-[13.5px] font-medium text-paper">{c.name}</b>
        <small className="block truncate text-[12px] leading-[1.45] text-text-faint">
          {c.category} · {c.tagline}
        </small>
      </span>
      <StatusDot tone={status.tone} label={status.label} />
      {status.tone === 'warn' ? (
        <Button size="xs" className="h-[26px] rounded-[8px] px-3 text-[12px]" onClick={onOpen}>
          Finish
        </Button>
      ) : (
        <Icon name="chevron-right" className="ml-1 size-3 text-text-faint" />
      )}
    </div>
  )
}
