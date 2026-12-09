import { useEffect, useRef } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'

const NO_LINES: string[] = []

export function LogsPanel({ projectId }: { projectId: string }): React.JSX.Element {
  const lines = useProjects((s) => s.logs[projectId] ?? NO_LINES)
  const open = useUi((s) => s.logsOpen)
  const toggle = useUi((s) => s.toggleLogs)
  const body = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) body.current?.scrollTo({ top: body.current.scrollHeight })
  }, [lines, open])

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
