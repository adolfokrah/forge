import type { StorageBucket } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Badge } from '@renderer/components/ui/badge'
import { Button } from '@renderer/components/ui/button'
import { SIDE, SIDE_LABEL, SIDE_NOTE, SIDE_ROW } from '@renderer/features/database/lib/classes'

/** Storage's left column: the buckets, the chosen one highlighted, and what they hold. */
export function BucketList({
  buckets,
  bucket,
  onPick
}: {
  buckets: StorageBucket[]
  bucket: string | null
  onPick: (name: string) => void
}): React.JSX.Element {
  return (
    <div className={SIDE}>
      <div className={SIDE_LABEL}>Buckets</div>
      <div className="flex min-h-0 flex-col gap-[2px] overflow-y-auto">
        {buckets.map((b) => (
          <Button
            key={b.name}
            variant="ghost"
            data-on={b.name === bucket}
            className={SIDE_ROW}
            onClick={() => onPick(b.name)}
          >
            <Icon name={b.public ? 'globe' : 'lock'} />
            <span className="min-w-0 flex-1 truncate text-left">{b.name}</span>
            {b.public && (
              <Badge variant="secondary" className="font-sans font-normal text-text-muted">
                Public
              </Badge>
            )}
          </Button>
        ))}
      </div>
      <div className={SIDE_NOTE}>
        Photos and files people upload on your site are kept here, in your Neon storage.
      </div>
    </div>
  )
}
