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
import { useRecordVisits } from './hooks/useRecordVisits'
import { PreviewOutsideBar } from './components/PreviewOutsideBar'
import { PreviewAttachedBar } from './components/PreviewAttachedBar'
import { usePreviewServer } from './hooks/usePreviewServer'
import { useSiteShown } from './hooks/useSiteShown'
import { usePhonePage, useProjectApps } from '@renderer/queries/mobile'
import { usePhoneTab } from './hooks/usePhoneTab'
import { useAppWindow } from './hooks/useAppWindow'
import { AppWindowPanel } from './components/AppWindowPanel'
import { useOpenInBrowser } from './hooks/useOpenInBrowser'
import { canAnnotate } from './lib/annotate-target'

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
  const server = usePreviewServer(projectId, !hidden)
  const { status, start, takeOver } = server
  const siteShown = useSiteShown(projectId)
  // A mobile app shows Forge's page with the QR code that opens it in Expo Go: in the site's
  // tab when it's all the project runs, else in a tab of its own beside the website.
  const apps = useProjectApps(projectId)
  const phoneOnly = !!apps?.phone && !apps.website
  // (The page itself says when the app is still starting.)
  const phonePage = usePhonePage(projectId, !!apps?.phone)
  // A desktop app runs in its own window: nothing loads here (its address is its debugging port).
  const appWindow = useAppWindow(projectId)
  const url = appWindow.isDesktop ? null : phoneOnly ? phonePage : server.url
  usePhoneTab(projectId, phoneOnly ? null : phonePage, !!url && !hidden)
  const { device, setDevice, reloadKey, setReloadKey, slot } = usePreviewPane()
  // On another website (a checkout's payment page): Reload or Back goes to the site's home.
  const outside = usePreviewOutside(reloadKey)
  const pageError = usePreviewPageError(projectId)
  // Pages the site (or the AI) opened in other tabs (shown in the pane's tab row).
  const { tabs, active } = usePreviewTabs()
  useRecordVisits(tabs)
  const shownTab = tabs.find((t) => t.id === active) ?? null
  const openPage = useOpenInBrowser(projectId, shownTab, url)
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
  const still = usePreviewView({
    slot,
    url,
    browsing,
    scope: projectId,
    hidden,
    reload: reloadKey,
    freeze: drawing
  })
  // While the AI is working, a failed preview is usually about to be fixed.
  const aiWorking = useAiWorking(projectId)
  const { aiBusy, stopAi } = useAiPreviewControl(projectId, setDevice)

  // No site to show (a video project, or its tab closed) and no browser tab: the pane lists
  // the tabs to open instead (NewTabList).
  if (!siteShown && !browsing) return <div hidden />

  // Something to tell instead of a page: Forge needs an OK to run the project, or its
  // start failed. Otherwise the tab is a browser like any other, blank until the app runs.
  const problem = status?.state === 'failed' && !aiWorking

  // A desktop app's own tab: it runs in a window of its own (a browser tab is still a browser).
  if (appWindow.isDesktop && !browsing)
    return (
      <div className="flex min-h-0 flex-1 flex-col" hidden={hidden}>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden border-t border-line bg-ink">
          {problem ? (
            <PreviewEmptyState projectId={projectId} status={status} start={start} />
          ) : (
            <AppWindowPanel
              running={status?.state === 'running'}
              onShow={appWindow.show}
              onRestart={appWindow.restart}
            />
          )}
        </div>
      </div>
    )

  return (
    <div className="flex min-h-0 flex-1 flex-col" hidden={hidden}>
      <PreviewToolbar
        tab={shownTab}
        annotating={annotating}
        note={note}
        device={device}
        aiDriving={!!url && aiBusy && aiWorking}
        onAnnotate={toggleAnnotate}
        onDevice={setDevice}
        canAnnotate={canAnnotate(shownTab, url)}
        canOpenInBrowser={openPage.canOpen}
        onOpenInBrowser={openPage.open}
        onStopAi={stopAi}
      />

      {status?.state === 'running' && status.attached && (
        <PreviewAttachedBar port={status.attached.port} onTakeOver={takeOver} />
      )}
      {url && outside && <PreviewOutsideBar url={outside} onBack={backHome} />}
      {url && !outside && pageError.message && !aiWorking && (
        <PreviewErrorBar projectId={projectId} message={pageError.message} logs={pageError.logs} />
      )}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden border-t border-line bg-ink">
        {!problem || browsing ? (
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
          <PreviewEmptyState projectId={projectId} status={status} start={start} />
        )}
      </div>
    </div>
  )
}
