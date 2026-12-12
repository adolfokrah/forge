import type { SiteLogLine, TailState } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

const LEVEL: Record<SiteLogLine['level'], string | undefined> = {
  info: undefined,
  error: 'log-error',
  dim: 'log-dim'
}

/** What the live part says before any request has arrived. */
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

function Lines({ lines }: { lines: SiteLogLine[] }): React.JSX.Element {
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

/** The live site's log: the kept entries of the chosen range, then the live stream. */
export function SiteLog({
  history,
  live,
  status
}: {
  history: {
    lines: SiteLogLine[]
    loading: boolean
    error: string | null
    more: boolean
    loadOlder: () => void
  }
  live: SiteLogLine[]
  status: TailState
}): React.JSX.Element {
  return (
    <>
      {history.more && !history.loading && (
        <div>
          <a className="link" onClick={history.loadOlder}>
            Load older
          </a>
        </div>
      )}
      {history.loading && (
        <div className="log-dim">
          <Icon name="loading" spin /> Loading the kept log…
        </div>
      )}
      {history.error && <div className="log-error">{history.error}</div>}
      <Lines lines={history.lines} />
      {!history.loading && !history.error && !history.lines.length && (
        <div className="log-dim">Nothing kept for this range.</div>
      )}
      {live.length ? (
        <>
          <div className="log-dim">— live from here —</div>
          <Lines lines={live} />
        </>
      ) : (
        note(status)
      )}
    </>
  )
}
