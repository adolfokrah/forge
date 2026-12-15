import type { SyncResult } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useConflictResolution } from '../hooks/useConflictResolution'

/** Someone changed the same parts on GitHub: keep this version or let the AI combine both. */
export function ConflictDialog({
  projectId,
  files,
  onClose
}: {
  projectId: string
  files: string[]
  onClose: (result?: SyncResult) => void
}): React.JSX.Element {
  const { busy, error, keepMine, letAi } = useConflictResolution(projectId, onClose)

  return (
    <div className="modal-overlay open">
      <div className="modal" role="dialog" aria-labelledby="gh-conflict-t">
        <div className="modal-head">
          <Icon name="git-merge" size={20} />
          <h2 className="h2" id="gh-conflict-t">
            Changes on both sides
          </h2>
        </div>
        <div className="modal-body">
          <p style={{ margin: 0 }}>
            Someone changed the same parts on GitHub that changed here. Nothing has been lost; your
            project is exactly as it was.
          </p>
          <div className="adds">
            {files.slice(0, 6).map((f) => (
              <div key={f}>
                <Icon name="file" />
                <span className="mono" style={{ fontSize: 12 }}>
                  {f}
                </span>
              </div>
            ))}
          </div>
          {error && <div className="msg-error">{error}</div>}
        </div>
        <div className="modal-foot">
          <Button variant="secondary" disabled={!!busy} onClick={() => onClose()}>
            Not now
          </Button>
          <Button variant="secondary" disabled={!!busy} onClick={() => void keepMine()}>
            {busy === 'mine' && <Icon name="loading" spin size={14} />} Keep my version
          </Button>
          <Button disabled={!!busy} onClick={() => void letAi()}>
            {busy === 'ai' ? (
              <Icon name="loading" spin size={14} />
            ) : (
              <Icon name="sparkle" size={14} />
            )}{' '}
            Let AI combine both
          </Button>
        </div>
      </div>
    </div>
  )
}
