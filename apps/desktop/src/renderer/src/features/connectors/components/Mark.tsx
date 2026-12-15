import type { ConnectorInfo } from '@shared/models'
import { cn } from '@renderer/lib/cn'

/** The connector's logo tile (frames: .lg2): 32px, or 40px at the top of its detail. */
export function Mark({ c, large }: { c: ConnectorInfo; large?: boolean }): React.JSX.Element {
  return (
    <span
      data-testid="connector-mark"
      className={cn(
        'grid flex-none place-items-center overflow-hidden border border-line bg-ink-3',
        large ? 'size-10 rounded-[10px]' : 'size-8 rounded-[8px]'
      )}
    >
      {c.icon ? (
        <img src={c.icon} alt="" className={large ? 'size-[22px]' : 'size-[18px]'} />
      ) : (
        <span className="text-[14px] font-semibold text-paper">{c.name[0]}</span>
      )}
    </span>
  )
}
