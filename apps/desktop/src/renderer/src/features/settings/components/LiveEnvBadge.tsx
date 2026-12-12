import type { LiveEnvRow, LiveEnvState } from '@shared/models'
import { cn } from '@renderer/lib/cn'

const LOOK: Record<LiveEnvState, { label: string; color?: string; hint: string }> = {
  live: { label: 'Live', color: 'green', hint: 'The live site has this value.' },
  changed: {
    label: 'Changed',
    color: 'yellow',
    hint: 'The live site has an older value. Publish to update it.'
  },
  unpublished: { label: 'Not published', hint: 'Only on this computer so far. Publish to use it.' },
  removed: {
    label: 'Still live',
    color: 'red',
    hint: 'Gone from here, but the live site still has it. Publishing again removes it.'
  },
  unused: {
    label: 'Not used',
    hint: 'This site has no server code, so nothing reads it. Only VITE_ values reach the page.'
  }
}

/** Where one secret stands against the live site; empty when there is nothing to say. */
export function LiveEnvBadge({ row }: { row: LiveEnvRow | undefined }): React.JSX.Element {
  if (!row) return <span />
  const look = LOOK[row.state]
  return (
    <span className={cn('tag', look.color)} title={look.hint}>
      {look.label}
    </span>
  )
}
