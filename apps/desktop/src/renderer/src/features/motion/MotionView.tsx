import { Spinner } from '@renderer/components/ui/spinner'
import { MotionBar } from './components/MotionBar'
import { MotionEditor } from './components/MotionEditor'
import { MotionEmpty } from './components/MotionEmpty'
import { MotionSetup } from './components/MotionSetup'
import { RenameVideoDialog } from './components/RenameVideoDialog'
import { DeleteVideoDialog } from './components/DeleteVideoDialog'
import { useMotionSetup } from './hooks/useMotionSetup'
import { useMotionVideoList } from './hooks/useMotionVideoList'
import { useVideoActions } from './hooks/useVideoActions'
import { useMotionEditor } from './hooks/useMotionEditor'
import { useMotionIdeas } from './hooks/useMotionIdeas'
import { useEditorSelection } from './hooks/useEditorSelection'
import { useSelectionToChat } from './hooks/useSelectionToChat'
import { useExportProgress } from './hooks/useExportProgress'

/**
 * Forge Motion: the project's videos. Sets up the video tools on first use, then shows the
 * open video in the editor (preview, timeline, inspector); the AI makes and changes videos
 * from the chat; selecting a layer or scene puts it in the chat box to ask about.
 */
export function MotionView({
  projectId,
  active
}: {
  projectId: string
  active: boolean
}): React.JSX.Element {
  const setup = useMotionSetup()
  const ready = setup.status?.state === 'ready'
  const { videos, current, select } = useMotionVideoList(projectId, ready)
  const actions = useVideoActions(projectId, current)
  const editor = useMotionEditor(projectId, current?.id ?? null, active && ready)
  const { startWithIdea } = useMotionIdeas(projectId)
  const picked = useEditorSelection(editor.url)
  useExportProgress(projectId)
  useSelectionToChat({
    projectId,
    video: current?.id ?? null,
    key: picked.key,
    selections: picked.selections,
    images: picked.images
  })

  if (!setup.status || (ready && !videos))
    return (
      <div className="flex flex-1 items-center justify-center gap-2 text-[13.5px] text-text-muted">
        <Spinner /> Opening Motion…
      </div>
    )
  if (!ready)
    return <MotionSetup status={setup.status} error={setup.error} onInstall={setup.install} />
  if (!videos?.length) return <MotionEmpty onIdea={startWithIdea} onNewVideo={actions.newVideo} />

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MotionBar
        videos={videos}
        current={current}
        onSelect={select}
        onRename={actions.startRename}
        onReveal={actions.reveal}
        onDelete={actions.startDelete}
      />
      {actions.error && (
        <p className="border-b border-line bg-ink-2 px-3 py-1.5 text-[12.5px] text-destructive">
          {actions.error}
        </p>
      )}
      <MotionEditor
        url={editor.url}
        loading={editor.loading}
        error={editor.error}
        onRetry={editor.retry}
        frameRef={picked.frameRef}
      />
      {actions.renaming && current && (
        <RenameVideoDialog
          name={current.name}
          onCancel={actions.closeDialogs}
          onRename={actions.rename}
        />
      )}
      {actions.deleting && current && (
        <DeleteVideoDialog
          name={current.name}
          onCancel={actions.closeDialogs}
          onDelete={actions.confirmDelete}
        />
      )}
    </div>
  )
}
