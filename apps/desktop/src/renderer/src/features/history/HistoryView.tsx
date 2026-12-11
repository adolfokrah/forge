import { Icon } from '@renderer/components/ui/Icon'
import { useHistoryView } from './hooks/useHistoryView'
import { useVersionSelection } from './hooks/useVersionSelection'
import { VersionDetails } from './components/VersionDetails'
import { VersionList } from './components/VersionList'
import { VersionPreview } from './components/VersionPreview'

/** The History tab: the project's saved versions, what each changed, preview and restore. */
export function HistoryView({ projectId }: { projectId: string }): React.JSX.Element {
  const {
    versions,
    selected,
    version,
    setSelected,
    confirming,
    setConfirming,
    busy,
    error,
    restore
  } = useVersionSelection(projectId)
  const { previewing, setPreviewing } = useHistoryView()

  if (versions && !versions.length) {
    return (
      <div className="preview-empty">
        <div>
          <Icon name="history" size={24} />
          No versions yet. Each change Forge makes is saved here.
        </div>
      </div>
    )
  }

  if (previewing) {
    return (
      <VersionPreview
        projectId={projectId}
        version={previewing}
        onClose={() => setPreviewing(null)}
        onRestore={() => {
          setSelected(previewing.hash)
          setPreviewing(null)
          setConfirming(true)
        }}
      />
    )
  }

  return (
    <div className="changes-split">
      <VersionList
        projectId={projectId}
        versions={versions}
        selected={selected}
        onSelect={setSelected}
      />
      <div className="diff-wrap">
        {version && (
          <VersionDetails
            projectId={projectId}
            version={version}
            confirming={confirming}
            busy={busy}
            error={error}
            onPreview={() => setPreviewing(version)}
            onConfirm={setConfirming}
            onRestore={() => void restore()}
          />
        )}
      </div>
    </div>
  )
}
