import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { AnnotateOverlay } from './AnnotateOverlay'
import { PreviewEmptyState } from './components/PreviewEmptyState'
import { PreviewToolbar } from './components/PreviewToolbar'
import { useAiPreviewControl } from './hooks/useAiPreviewControl'
import { useAiWorking } from '@renderer/hooks/useAiWorking'
import { useDrawOnPreview } from './hooks/useDrawOnPreview'
import { useFlashNote } from './hooks/useFlashNote'
import { usePickParts } from './hooks/usePickParts'
import { usePreviewPane } from './hooks/usePreviewPane'
import { usePreviewOutside } from './hooks/usePreviewOutside'
import { usePreviewPageError } from './hooks/usePreviewPageError'
import { PreviewErrorBar } from './components/PreviewErrorBar'
import { usePreviewView } from './hooks/usePreviewView'
import { usePreviewTabs } from './hooks/usePreviewTabs'
import { PreviewTabs } from './components/PreviewTabs'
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
  const { device, setDevice, reloadKey, setReloadKey, slot } = usePreviewPane()
  // On another website (a checkout's payment page): Reload or Back goes to the site's home.
  const outside = usePreviewOutside(reloadKey)
  const pageError = usePreviewPageError(projectId)
  // Pages the site (or the AI) opened in other tabs.
  const { tabs, active } = usePreviewTabs()
  const backHome = (): void => setReloadKey((k) => k + 1)
  const { note, flash } = useFlashNote()
  // Select: each click adds a part of the page; Done, Enter or the Select icon attaches them.
  const { picking, pick } = usePickParts(projectId, slot, flash)
  const { drawing, setDrawing, attachDrawing } = useDrawOnPreview(projectId, slot, flash)
  // The site in a real browser view over this spot; a still picture while drawing on it
  // or while Forge's own menus cover it.
  const still = usePreviewView({ slot, url, hidden, reload: reloadKey, freeze: drawing })
  // While the AI is working, a failed preview is usually about to be fixed.
  const aiWorking = useAiWorking(projectId)
  const { aiBusy, stopAi } = useAiPreviewControl(projectId, setDevice)

  return (
    <div className="tab-view active" hidden={hidden}>
      {url && <PreviewTabs tabs={tabs} active={active} />}
      <PreviewToolbar
        projectId={projectId}
        tab={tabs.find((t) => t.id === active) ?? null}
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
      {url && !outside && pageError.message && !aiWorking && (
        <PreviewErrorBar projectId={projectId} message={pageError.message} logs={pageError.logs} />
      )}
      {/* Only while the AI's reply is still going. */}
      {url && aiBusy && aiWorking && (
        <div className="ai-driving" role="status">
          <span className="dot" />
          Forge is using the preview
          <button type="button" onClick={stopAi}>
            Stop
          </button>
        </div>
      )}
      {url ? (
        <div className={cn('preview-stage', device === 'mobile' && 'mobile', picking && 'picking')}>
          <div ref={slot} className="site-frame preview-slot" aria-label="Site preview">
            {still && <img className="preview-still" src={still} alt="" draggable={false} />}
          </div>
          {drawing && (
            <AnnotateOverlay onCancel={() => setDrawing(false)} onAttach={attachDrawing} />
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
