import { shell } from 'electron'
import { emit } from '../../lib/events'
import { getMainWindow } from '../../lib/main-window'
import { openTab } from '../preview/preview-view'
import { isLocalOrigin } from '../../app/local-origin'

// A web link from Forge's own UI (a link in chat, a connector's site, the live site):
// Forge asks whether to open it in its own browser (a preview tab) or the person's
// browser; the renderer shows the choice (and remembers it if asked). Sign-ins,
// installers and billing pages go straight to the person's browser, not through here.

/** Asks the renderer where to open a link (https, or a local dev server); with no window to ask, the browser. */
export function openLink(url: string): void {
  if (!linkMayOpen(url)) return
  if (getMainWindow()) emit('app:open-link', { url })
  else void shell.openExternal(url)
}

/**
 * Opens a link where the person chose: a preview tab (false when no project's preview
 * is open to hold it) or their own browser.
 */
export async function openLinkIn(url: string, where: 'forge' | 'external'): Promise<boolean> {
  if (!linkMayOpen(url)) return false
  if (where === 'forge') return openTab(url) !== null
  await shell.openExternal(url)
  return true
}

/** Links Forge opens: https pages, and sites running on this computer (http://localhost:…). */
function linkMayOpen(url: string): boolean {
  return /^https:\/\//.test(url) || isLocalOrigin(url)
}
