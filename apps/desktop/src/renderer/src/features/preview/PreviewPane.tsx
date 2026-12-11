import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { AnnotateOverlay } from './AnnotateOverlay'
import { PickToolbar } from './components/PickToolbar'
import { PreviewEmptyState } from './components/PreviewEmptyState'
import { PreviewToolbar } from './components/PreviewToolbar'
import { useAiPreviewControl } from './hooks/useAiPreviewControl'
import { useAiWorking } from '@renderer/hooks/useAiWorking'
import { useDrawOnPreview } from './hooks/useDrawOnPreview'
import { useFlashNote } from './hooks/useFlashNote'
import { usePickParts } from './hooks/usePickParts'
import { usePreviewPane } from './hooks/usePreviewPane'
import { PREVIEW_FRAME_NAME } from '@shared/constants'
import { usePreviewOutside } from './hooks/usePreviewOutside'
import { PreviewOutsideBar } from './components/PreviewOutsideBar'
import { usePreviewServer } from './hooks/usePreviewServer'

/** The Preview tab: the running site, with Select, Draw, phone width and the AI's control. */
export function PreviewPane({
  projectId,
  hidden = false
}: {
  projectId: string
  hidden?: boolean
}): React.JSX.Element {
  const { status, url, autoStartPreview, start, openInBrowser, takeOver } =
    usePreviewServer(projectId)
  const { device, setDevice, reloadKey, setReloadKey, frame } = usePreviewPane()
  // On another website (a checkout's payment page): Reload or Back goes to the site's home.
  const outside = usePreviewOutside(reloadKey)
  const backHome = (): void => setReloadKey((k) => k + 1)
  const { note, flash } = useFlashNote()
  // Select: each click adds a part of the page; Done, Enter or the Select icon attaches them.
  const { picking, pickedCount, pick, clear, cancel, finish } = usePickParts(
    projectId,
    frame,
    flash
  )
  const { drawing, setDrawing, attachDrawing } = useDrawOnPreview(projectId, frame, flash)
  // While the AI is working, a failed preview is usually about to be fixed.
  const aiWorking = useAiWorking(projectId)
  const { aiBusy, stopAi } = useAiPreviewControl(projectId, setDevice)

  return (
    <div className="tab-view active" hidden={hidden}>
      <PreviewToolbar
        projectId={projectId}
        url={url}
        hidden={hidden}
        picking={picking}
        drawing={drawing}
        note={note}
        device={device}
        onReload={backHome}
        onPick={() => void pick()}
        onToggleDrawing={() => setDrawing((d) => !d)}
        onDevice={setDevice}
        onOpenInBrowser={openInBrowser}
      />

      {status?.state === 'running' && status.attached && (
        <div className="preview-attached" role="status">
          <Icon name="plug" size={14} />
          <span>Using the server already running on port {status.attached.port}</span>
          <button
            type="button"
            className="link"
            title="Close that server and let Forge run the preview, so Forge and the AI can see its errors"
            onClick={takeOver}
          >
            Let Forge run it
          </button>
        </div>
      )}
      {url && outside && <PreviewOutsideBar url={outside} onBack={backHome} />}
      {url ? (
        <div className={cn('preview-stage', device === 'mobile' && 'mobile', picking && 'picking')}>
          <iframe
            ref={frame}
            key={reloadKey}
            className="site-frame"
            src={url}
            name={PREVIEW_FRAME_NAME}
            title="Site preview"
          />
          {picking && (
            <PickToolbar
              pickedCount={pickedCount}
              onClear={clear}
              onCancel={cancel}
              onFinish={finish}
            />
          )}
          {drawing && (
            <AnnotateOverlay onCancel={() => setDrawing(false)} onAttach={attachDrawing} />
          )}
          {/* Only while the AI's reply is still going. */}
          {aiBusy && aiWorking && (
            <div className="ai-driving" role="status">
              <span className="dot" />
              Forge is using the preview
              <button type="button" onClick={stopAi}>
                Stop
              </button>
            </div>
          )}
        </div>
      ) : (
        <PreviewEmptyState
          projectId={projectId}
          status={status}
          aiWorking={aiWorking}
          autoStartPreview={autoStartPreview}
          start={start}
        />
      )}
    </div>
  )
}
