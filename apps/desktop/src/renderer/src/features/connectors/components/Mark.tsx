import type { ConnectorInfo } from '@shared/models'
import { cn } from '@renderer/lib/cn'

/** The connector's icon in the rounded tile used across the tab. */
export function Mark({ c, large }: { c: ConnectorInfo; large?: boolean }): React.JSX.Element {
  return (
    <span className={cn('pmark cx-mark', large && 'ext-icon')}>
      {c.icon ? <img src={c.icon} alt="" /> : c.name[0]}
    </span>
  )
}
