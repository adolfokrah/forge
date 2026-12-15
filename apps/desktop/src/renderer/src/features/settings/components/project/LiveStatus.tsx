import type { LiveEnvRow } from '@shared/models'
import { CELL_NOTE } from '../../lib/classes'
import { LIVE_LOOK } from '../../lib/live-env'
import { StatusDot } from '../layout/StatusDot'

/** A secret against the live site: a dot and a word, and what that means under it. */
export function LiveStatus({ row }: { row: LiveEnvRow | undefined }): React.JSX.Element | null {
  if (!row) return null
  const look = LIVE_LOOK[row.state]
  return (
    <>
      <StatusDot tone={look.tone}>{look.label}</StatusDot>
      <small className={`${CELL_NOTE} mt-[3px] leading-[1.4]`}>{look.hint}</small>
    </>
  )
}
