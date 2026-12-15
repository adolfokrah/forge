import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { useFollowLogs } from './hooks/useFollowLogs'
import { useLogsPanel } from './hooks/useLogsPanel'
import { RANGES, useSiteHistory } from './hooks/useSiteHistory'
import { useSiteTail } from './hooks/useSiteTail'
import { SiteLog } from './SiteLog'

/**
 * The Logs panel under the project: the preview server's output, and for a published
 * project a second tab with the live site's log: the kept entries of the last hour, day
 * or week, then each request as it happens. Newest at the bottom.
 */
export function LogsPanel({ projectId }: { projectId: string }): React.JSX.Element {
  const { lines, open, toggle, tab, setTab, published } = useLogsPanel(projectId)
  const siteActive = open && tab === 'site'
  const site = useSiteTail(projectId, siteActive)
  const history = useSiteHistory(projectId, siteActive)
  const { body } = useFollowLogs(tab === 'site' ? site.lines : lines, open)
  const show = (which: typeof tab): void => {
    setTab(which)
    if (!open) toggle()
  }

  return (
    <div className={open ? 'panel' : 'panel collapsed'}>
      <div className="panel-tabs">
        <span className={cn('ptab', tab === 'preview' && 'active')} onClick={() => show('preview')}>
          Logs
        </span>
        {published && (
          <span className={cn('ptab', tab === 'site' && 'active')} onClick={() => show('site')}>
            <Icon
              name="circle-filled"
              size={8}
              className={site.status.state === 'on' ? 'log-ok' : 'log-dim'}
            />
            Live site
          </span>
        )}
        <span className="spacer" />
        {siteActive && (
          <>
            <select
              className="select"
              aria-label="How far back"
              value={history.hours}
              onChange={(e) => history.setHours(Number(e.target.value))}
            >
              {RANGES.map((r) => (
                <option key={r.hours} value={r.hours}>
                  {r.label}
                </option>
              ))}
            </select>
            <IconButton title="Clear" onClick={site.clear}>
              <Icon name="clear-all" />
            </IconButton>
          </>
        )}
        <IconButton title={open ? 'Hide logs' : 'Show logs'} onClick={toggle}>
          <Icon name={open ? 'chevron-down' : 'chevron-up'} />
        </IconButton>
      </div>
      <div className="panel-body" ref={body}>
        {tab === 'site' ? (
          <SiteLog history={history} live={site.lines} status={site.status} />
        ) : lines.length ? (
          lines.map((l, i) => <div key={i}>{l || ' '}</div>)
        ) : (
          <div className="log-dim">Nothing here yet.</div>
        )}
      </div>
    </div>
  )
}
