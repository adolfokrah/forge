import type { SiteLogLine, TailState } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

const LEVEL: Record<SiteLogLine['level'], string | undefined> = {
  info: undefined,
  error: 'log-error',
  dim: 'log-dim'
}

/** What the live site tab says before any request has arrived. */
function note(status: TailState): React.JSX.Element {
  switch (status.state) {
    case 'connecting':
      return (
        <div className="log-dim">
          <Icon name="loading" spin /> Connecting to your live site…
        </div>
      )
    case 'on':
      return (
        <div className="log-dim">
          Watching your live site. Open it in a browser and each request shows up here.
        </div>
      )
    case 'error':
      return <div className="log-error">{status.message}</div>
    default:
      return <div className="log-dim">Nothing here yet.</div>
  }
}

/** The live site's log: one line per request, with what the site logged under it. */
export function SiteLog({
  lines,
  status
}: {
  lines: SiteLogLine[]
  status: TailState
}): React.JSX.Element {
  if (!lines.length) return note(status)
  return (
    <>
      {lines.map((l, i) => (
        <div key={i} className={LEVEL[l.level]}>
          {l.text}
        </div>
      ))}
    </>
  )
}
