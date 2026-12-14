import type { SetupProgress } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

/** An install or sign-in under way: a bar when the percent is known, and its message. */
export function SetupProgressNote({
  p
}: {
  p: SetupProgress | undefined
}): React.JSX.Element | null {
  if (!p || p.state === 'done') return null
  return (
    <div className={p.state === 'failed' ? 'setup-progress bad' : 'setup-progress'}>
      {p.percent !== null && p.state === 'running' && (
        <div className="usage-track">
          <div className="usage-fill" style={{ width: `${p.percent}%` }} />
        </div>
      )}
      <small title={p.message}>
        {p.state === 'running' && <Icon name="loading" spin size={12} />}
        {p.state === 'failed' && <Icon name="error" size={12} />}
        {p.message}
      </small>
    </div>
  )
}
