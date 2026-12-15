import type { StorageBucket } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'

/** Storage's left column: the buckets, the chosen one highlighted. */
export function BucketList({
  buckets,
  bucket,
  refresh,
  onPick
}: {
  buckets: StorageBucket[]
  bucket: string | null
  refresh: () => void
  onPick: (name: string) => void
}): React.JSX.Element {
  return (
    <div className="cx-side db-side">
      <div className="pane-head">
        <span className="section-label title">Buckets</span>
        <IconButton title="Refresh" onClick={refresh}>
          <Icon name="refresh" />
        </IconButton>
      </div>
      <div className="cx-side-scroll">
        {buckets.map((b) => (
          <div
            key={b.name}
            className={cn('db-table', b.name === bucket && 'selected')}
            onClick={() => onPick(b.name)}
          >
            <Icon name={b.public ? 'globe' : 'lock'} />
            <span className="db-name">{b.name}</span>
            {b.public && <span className="badge">Public</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
