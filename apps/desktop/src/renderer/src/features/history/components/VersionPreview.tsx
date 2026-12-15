import type { Version } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useVersionPreview } from '../hooks/useVersionPreview'

/** An old version running on its own preview server, shown over the History tab. */
export function VersionPreview({
  projectId,
  version,
  onClose,
  onRestore
}: {
  projectId: string
  version: Version
  onClose: () => void
  onRestore: () => void
}): React.JSX.Element {
  const { url, error } = useVersionPreview(projectId, version.hash)

  return (
    <div className="version-preview">
      <div className="version-preview-bar">
        <Icon name="eye" />
        <span>
          Previewing <b>version {version.number}</b> · {version.title}
        </span>
        <span className="spacer" />
        <span className="muted" style={{ fontSize: 12 }}>
          Your project is not changed
        </span>
        {!version.current && (
          <Button variant="secondary" onClick={onRestore}>
            <Icon name="discard" size={14} /> Restore this version
          </Button>
        )}
        <Button onClick={onClose}>
          <Icon name="close" size={14} /> Close preview
        </Button>
      </div>
      {url ? (
        <iframe className="site-frame" src={url} title={`Version ${version.number}`} />
      ) : (
        <div className="preview-empty">
          <div>
            {error ? (
              <>
                <Icon name="warning" className="warn" size={24} />
                {error}
              </>
            ) : (
              <>
                <Icon name="loading" spin size={24} />
                Starting version {version.number}…
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
