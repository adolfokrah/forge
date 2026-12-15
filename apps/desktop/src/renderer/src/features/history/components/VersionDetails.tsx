import type { Version } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useVersionFiles } from '../hooks/useVersionFiles'
import { FileChange } from './FileChange'

/** The selected version: when it was saved, what changed, and Preview and Restore. */
export function VersionDetails({
  projectId,
  version,
  confirming,
  busy,
  error,
  onPreview,
  onConfirm,
  onRestore
}: {
  projectId: string
  version: Version
  confirming: boolean
  busy: boolean
  error: string | null
  onPreview: () => void
  /** Opens or closes the "Go back to this version?" question. */
  onConfirm: (confirming: boolean) => void
  onRestore: () => void
}): React.JSX.Element {
  const files = useVersionFiles(projectId, version.hash)
  return (
    <div className="ver">
      <div className="ver-head">
        <div style={{ minWidth: 0 }}>
          <div className="ver-title">
            Version {version.number} · {version.title}
          </div>
          <div className="muted" style={{ fontSize: 12 }}>
            {new Date(version.date).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short'
            })}
          </div>
        </div>
        <span className="spacer" />
        {!version.current && !confirming && (
          <Button variant="secondary" onClick={onPreview}>
            <Icon name="eye" size={14} /> Preview this version
          </Button>
        )}
        {!version.current &&
          (confirming ? (
            <div className="restore-confirm">
              <span>Go back to this version? Your current version stays in History.</span>
              <Button variant="secondary" onClick={() => onConfirm(false)}>
                Cancel
              </Button>
              <Button disabled={busy} onClick={onRestore}>
                {busy ? <Icon name="loading" spin size={14} /> : <Icon name="discard" size={14} />}{' '}
                Restore
              </Button>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => onConfirm(true)}>
              <Icon name="discard" size={14} /> Restore
            </Button>
          ))}
      </div>
      {error && (
        <div className="msg-error">
          <Icon name="error" size={14} />
          {error}
        </div>
      )}

      {version.summary && (
        <>
          <h4 className="ver-h">What changed</h4>
          <p className="ver-summary">{version.summary}</p>
        </>
      )}

      <h4 className="ver-h">Files</h4>
      {files === null ? (
        <div className="thinking">
          <Icon name="loading" spin /> Loading…
        </div>
      ) : files.length ? (
        <div className="ver-files">
          {files.map((f) => (
            <FileChange key={f.path} projectId={projectId} hash={version.hash} file={f} />
          ))}
        </div>
      ) : (
        <p className="muted">No files changed in this version.</p>
      )}
    </div>
  )
}
