import { cn } from '@renderer/lib/cn'
import { AnnotateOverlay } from './AnnotateOverlay'
import { PreviewEmptyState } from './components/PreviewEmptyState'
import { PreviewToolbar } from './components/PreviewToolbar'
import { useAiPreviewControl } from './hooks/useAiPreviewControl'
import { useAiWorking } from '@renderer/hooks/useAiWorking'
import { useAnnotateMode } from './hooks/useAnnotateMode'
import { useDrawOnPreview } from './hooks/useDrawOnPreview'
import { useFlashNote } from './hooks/useFlashNote'
import { usePickParts } from './hooks/usePickParts'
import { usePreviewPane } from './hooks/usePreviewPane'
import { usePreviewOutside } from './hooks/usePreviewOutside'
import { usePreviewPageError } from './hooks/usePreviewPageError'
import { PreviewErrorBar } from './components/PreviewErrorBar'
import { usePreviewView } from './hooks/usePreviewView'
import { usePreviewTabs } from './hooks/usePreviewTabs'
import { PreviewOutsideBar } from './components/PreviewOutsideBar'
import { PreviewAttachedBar } from './components/PreviewAttachedBar'
import { usePreviewServer } from './hooks/usePreviewServer'
import { useSiteShown } from './hooks/useSiteShown'
import { NothingOpen } from './components/NothingOpen'
import { MobilePreview } from '@renderer/features/mobile/MobilePreview'

/**
 * The Preview tab: the address bar, then the running site in the pane's well, with
 * Annotate, phone width and the AI's control. The site is a native view main draws over
 * the slot (.preview-slot); nothing of the page may sit over it.
 */
export function PreviewPane({
  projectId,
  hidden = false
}: {
  projectId: string
  hidden?: boolean
}): React.JSX.Element {
  const { status, url, autoStartPreview, start, openInBrowser, takeOver } = usePreviewServer(
    projectId,
    !hidden
  )
  const { device, setDevice, reloadKey, setReloadKey, slot } = usePreviewPane()
  // On another website (a checkout's payment page): Reload or Back goes to the site's home.
  const outside = usePreviewOutside(reloadKey)
  const pageError = usePreviewPageError(projectId)
  // Pages the site (or the AI) opened in other tabs (shown in the pane's tab row).
  const { tabs, active } = usePreviewTabs()
  const backHome = (): void => setReloadKey((k) => k + 1)
  const { note, flash } = useFlashNote()
  // Point at elements: each click adds a part of the page; Done, Enter or Annotate attaches them.
  const { picking, pick } = usePickParts(projectId, slot, flash)
  const { drawing, setDrawing, attachDrawing } = useDrawOnPreview(projectId, slot, flash)
  const { annotating, toggleAnnotate, pointAt } = useAnnotateMode({
    picking,
    pick,
    drawing,
    setDrawing
  })
  // The site in a real browser view over this spot; a still picture while drawing on it
  // or while Forge's own menus cover it.
  // A browser tab (not the site's) showing: the view shows even with no site running.
  const browsing = tabs.some((t) => !t.site && t.id === active)
  const { siteShown, isVideoProject, isPhoneApp, instead, openInstead } = useSiteShown(projectId)
  const still = usePreviewView({
    slot,
    // A phone app's server isn't a page to show: the phone frame shows its QR code instead.
    url: isPhoneApp ? null : url,
    browsing,
    scope: projectId,
    hidden,
    reload: reloadKey,
    freeze: drawing
  })
  // While the AI is working, a failed preview is usually about to be fixed.
  const aiWorking = useAiWorking(projectId)
  const { aiBusy, stopAi } = useAiPreviewControl(projectId, setDevice)

  // No site to show (a video project, or its tab closed) and no browser tab: nothing here.
  if (!siteShown && !browsing)
    return (
      <div className="flex min-h-0 flex-1 flex-col" hidden={hidden}>
        <NothingOpen
          insteadLabel={instead?.label ?? null}
          isVideoProject={isVideoProject}
          onOpenInstead={openInstead}
        />
      </div>
    )

  // A phone app: the code to open it on a phone once it runs; until then, the usual start.
  if (isPhoneApp && !browsing)
    return (
      <div className="flex min-h-0 flex-1 flex-col" hidden={hidden}>
        <div className="mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-line bg-ink">
          {url ? (
            <MobilePreview projectId={projectId} />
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
      </div>
    )

  return (
    <div className="flex min-h-0 flex-1 flex-col" hidden={hidden}>
      <PreviewToolbar
        projectId={projectId}
        tab={tabs.find((t) => t.id === active) ?? null}
        url={url}
        hidden={hidden}
        annotating={annotating}
        note={note}
        device={device}
        aiDriving={!!url && aiBusy && aiWorking}
        onReload={backHome}
        onAnnotate={toggleAnnotate}
        onDevice={setDevice}
        onOpenInBrowser={openInBrowser}
        onStopAi={stopAi}
      />

      {status?.state === 'running' && status.attached && (
        <PreviewAttachedBar port={status.attached.port} onTakeOver={takeOver} />
      )}
      {url && outside && <PreviewOutsideBar url={outside} onBack={backHome} />}
      {url && !outside && pageError.message && !aiWorking && (
        <PreviewErrorBar projectId={projectId} message={pageError.message} logs={pageError.logs} />
      )}
      <div className="mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-line bg-ink">
        {url || browsing ? (
          <div
            className={cn(
              'relative flex min-h-0 flex-1 justify-center overflow-hidden',
              device === 'mobile' && 'overflow-auto bg-ink-2 p-5',
              picking && 'shadow-[inset_0_0_0_2px_var(--brand)]'
            )}
          >
            <div
              ref={slot}
              className={cn(
                'preview-slot relative overflow-hidden',
                device === 'mobile'
                  ? 'min-h-full w-[390px] rounded-[22px] border-[6px] border-line'
                  : 'h-full w-full'
              )}
              aria-label="Site preview"
            >
              {still && (
                <img
                  className="pointer-events-none block size-full object-fill select-none"
                  src={still}
                  alt=""
                  draggable={false}
                />
              )}
            </div>
            {drawing && (
              <AnnotateOverlay
                onCancel={() => setDrawing(false)}
                onAttach={attachDrawing}
                onPointAt={pointAt}
              />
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
    </div>
  )
}
