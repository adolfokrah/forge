import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'
import { useFollowLogs } from './hooks/useFollowLogs'
import { useLogsPanel } from './hooks/useLogsPanel'

/** The Logs panel under the project: the preview server's output, newest at the bottom. */
export function LogsPanel({ projectId }: { projectId: string }): React.JSX.Element {
  const { lines, open, toggle } = useLogsPanel(projectId)
  const { body } = useFollowLogs(lines, open)

  return (
    <div className={open ? 'panel' : 'panel collapsed'}>
      <div className="panel-tabs">
        <span className="ptab active" onClick={() => !open && toggle()}>
          Logs
        </span>
        <span className="spacer" />
        <IconButton title={open ? 'Hide logs' : 'Show logs'} onClick={toggle}>
          <Icon name={open ? 'chevron-down' : 'chevron-up'} />
        </IconButton>
      </div>
      <div className="panel-body" ref={body}>
        {lines.length ? (
          lines.map((l, i) => <div key={i}>{l || ' '}</div>)
        ) : (
          <div className="log-dim">Nothing here yet.</div>
        )}
      </div>
    </div>
  )
}
