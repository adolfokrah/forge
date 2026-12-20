import { PreviewToolbar } from '@renderer/features/preview/components/PreviewToolbar'
import { NOOP } from '../../lib/noop'

/**
 * A browser tab as the app draws it: its own toolbar (back, forward, reload, the page's
 * local address, Annotate on the site's tab, phone or desktop width), then the page in the
 * pane's well, scrolled down by `scroll` pixels.
 */
export function PreviewPane({
  url,
  title,
  site = true,
  scroll,
  anchor = 'preview',
  picking = false,
  overlay,
  children
}: {
  /** The address in the bar, like http://localhost:5173/. */
  url: string
  /** The page's title (the tab's name). */
  title: string
  /** The site's own tab (Annotate works on it). */
  site?: boolean
  scroll: number
  /** The page's `data-tour` name, for the camera. */
  anchor?: string
  /** Annotate is on. */
  picking?: boolean
  /** Drawn over the page, like Annotate's bar. */
  overlay?: React.ReactNode
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PreviewToolbar
        tab={{
          id: site ? 1 : 2,
          site,
          title,
          url,
          loading: false,
          canGoBack: false,
          canGoForward: false
        }}
        annotating={picking}
        note={null}
        device="desktop"
        aiDriving={false}
        onAnnotate={NOOP}
        onDevice={NOOP}
        canAnnotate
        canOpenInBrowser
        onOpenInBrowser={NOOP}
        onStopAi={NOOP}
      />
      <div className="mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-line bg-ink">
        <div className="relative min-h-0 flex-1 overflow-hidden" data-tour={anchor}>
          <div style={{ transform: `translateY(${-scroll}px)` }}>{children}</div>
          {overlay}
        </div>
      </div>
    </div>
  )
}
