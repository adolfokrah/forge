import type { WebContents } from 'electron'
import { emit } from '../../lib/events'
import { pageErrorMessage } from './page-error-rules'

// Notices when the person's site loads but shows an error instead of the page (a server
// error, the dev server's error overlay, a crashed page), so the preview can offer
// "Let Forge fix it" instead of leaving them with raw error text.

/** The dev server's error overlay (Vite), read from inside the page. */
const OVERLAY_SCRIPT = `(() => {
  const o = document.querySelector('vite-error-overlay')
  return o ? (o.shadowRoot?.querySelector('.message')?.textContent || 'error').slice(0, 500) : null
})()`

let current: string | null = null

function report(message: string | null): void {
  if (message === current) return
  current = message
  emit('preview:page-error', { message })
}

/** Watches the site's tab (`isSite` says whether this view is it now). */
export function watchPageErrors(wc: WebContents, isSite: () => boolean): void {
  let status = 200
  let timer: NodeJS.Timeout | null = null
  const check = (): void => {
    if (!isSite() || wc.isDestroyed()) return
    void wc
      .executeJavaScript(OVERLAY_SCRIPT, true)
      .then((overlay: string | null) => report(pageErrorMessage(status, overlay)))
      .catch(() => report(pageErrorMessage(status, null)))
  }
  const soon = (): void => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(check, 500)
  }
  wc.on('did-navigate', (_e, _url, code) => {
    status = code
    if (isSite()) report(pageErrorMessage(status, null))
  })
  wc.on('did-stop-loading', soon)
  // The overlay can appear later, after an edit, without a new page load.
  wc.on('console-message', (e) => {
    if (e.level === 'error') soon()
  })
  wc.on('render-process-gone', () => {
    if (isSite()) report('The page crashed.')
  })
}

/** The preview closed or switched site: no error to show. */
export function clearPageError(): void {
  report(null)
}
