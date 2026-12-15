import type { Version } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { timeAgo } from '@renderer/lib/format'
import { useSaveVersion } from '../hooks/useSaveVersion'

/** The column of saved versions, with "Save a version" when saving isn't automatic. */
export function VersionList({
  projectId,
  versions,
  selected,
  onSelect
}: {
  projectId: string
  versions: Version[] | null
  selected: string | null
  onSelect: (hash: string) => void
}): React.JSX.Element {
  const { saveVersions, saveNow } = useSaveVersion(projectId)
  return (
    <div className="cp-list">
      <div className="pane-head" style={{ height: 30 }}>
        <span className="section-label title">Versions</span>
        {saveVersions ? (
          <span className="muted" style={{ fontSize: 11 }}>
            Saved after every change
          </span>
        ) : (
          <Button
            variant="secondary"
            style={{ height: 22, marginLeft: 'auto' }}
            disabled={saveNow.isPending}
            title="Save what's changed as a new version"
            onClick={() => saveNow.mutate()}
          >
            {saveNow.isPending ? (
              <Icon name="loading" spin size={14} />
            ) : (
              <Icon name="save" size={14} />
            )}
            Save a version
          </Button>
        )}
      </div>
      {saveNow.data === false && (
        <p className="muted" style={{ padding: '4px 12px', fontSize: 12 }}>
          Nothing has changed since the last version.
        </p>
      )}
      {saveNow.error && <div className="msg-error">{saveNow.error.message}</div>}
      {(versions ?? []).map((v) => (
        <div
          key={v.hash}
          className={cn('cp', v.hash === selected && 'selected')}
          onClick={() => onSelect(v.hash)}
        >
          <div className="cp-top">
            <Icon
              name={v.current ? 'circle-filled' : 'circle-large-outline'}
              size={10}
              className={v.current ? 'text-accent' : ''}
            />
            <span className="cp-title">{v.title}</span>
            {v.current && <span className="current-tag">Current</span>}
          </div>
          <div className="cp-meta">
            <span>Version {v.number}</span>
            <span>{timeAgo(v.date)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
