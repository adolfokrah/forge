import { WebContentsView } from 'electron'
import { emit } from '../../lib/events'
import { getMainWindow } from '../../lib/main-window'
import type { Rect } from './rect'
import { pickBarAction, pickBarBounds, pickBarHtml } from './pick-bar-page'

// Select's bar floating over the live preview: a small view of its own, laid above the
// preview's view (nothing of Forge's page can be). Its buttons tell the renderer, which
// runs Select as before (preview:pick-bar-action).

let bar: WebContentsView | null = null
let dark: boolean | null = null
/** What the renderer last said: shown while Select runs, with its count. */
let want = { visible: false, text: '', count: 0, dark: true }

function create(): WebContentsView | null {
  const win = getMainWindow()
  if (!win) return null
  const v = new WebContentsView({
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false }
  })
  v.setBackgroundColor('#00000000')
  v.setVisible(false)
  // Added last: on top of the preview.
  win.contentView.addChildView(v)
  v.webContents.on('did-navigate-in-page', (_e, url) => {
    const action = pickBarAction(url)
    if (action) emit('preview:pick-bar-action', { action })
  })
  // Its own page only.
  v.webContents.on('will-navigate', (e) => e.preventDefault())
  v.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.on('closed', () => {
    bar = null
  })
  return v
}

/** Select started, stopped or its count changed (from the renderer). */
export function setPickBarState(s: typeof want): void {
  want = s
}

/**
 * Puts the bar over the preview's box (window pixels), or hides it: while Select isn't
 * running, or the preview isn't on screen (`preview` null). Called on every change of
 * either, so the bar follows the preview as it moves and resizes.
 */
export async function placePickBar(preview: Rect | null): Promise<void> {
  const s = want
  if (!s.visible || !preview) {
    bar?.setVisible(false)
    return
  }
  bar ??= create()
  if (!bar) return
  // Always above the preview, even if that view came later.
  getMainWindow()?.contentView.addChildView(bar)
  if (dark !== s.dark) {
    dark = s.dark
    await bar.webContents.loadURL(
      `data:text/html;charset=utf-8,${encodeURIComponent(pickBarHtml(s.dark))}`
    )
  }
  bar.setBounds(pickBarBounds(preview))
  await bar.webContents
    .executeJavaScript(`window.setBar(${JSON.stringify(s.text)}, ${Number(s.count) || 0})`)
    .catch(() => undefined)
  bar.setVisible(true)
}
