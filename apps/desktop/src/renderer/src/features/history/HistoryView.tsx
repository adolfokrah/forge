import { Icon } from '@renderer/components/ui/Icon'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { usePanelLayout } from '@renderer/hooks/usePanelLayout'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from '@renderer/components/ui/empty'
import { useHistoryView } from './hooks/useHistoryView'
import { useVersionSelection } from './hooks/useVersionSelection'
import { VersionDetails } from './components/VersionDetails'
import { VersionList } from './components/VersionList'
import { VersionPreview } from './components/VersionPreview'

/**
 * The History tab (frames split-history): the project's saved versions as a timeline,
 * what the picked one changed, previewing it and going back to it.
 */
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
  const layout = usePanelLayout('history')

  if (versions && !versions.length) {
    return (
      <Empty className="flex-1">
        <EmptyHeader>
          <EmptyMedia>
            <Icon name="clock" className="size-6 text-text-faint" />
          </EmptyMedia>
          <EmptyDescription>
            No versions yet. Each change Forge makes is saved here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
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
    <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1" {...layout}>
      <ResizablePanel id="versions" defaultSize={228} minSize={180} maxSize={480}>
        <VersionList
          projectId={projectId}
          versions={versions}
          selected={selected}
          onSelect={setSelected}
        />
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel id="details" minSize={360}>
        {version ? (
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
        ) : (
          <div />
        )}
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
