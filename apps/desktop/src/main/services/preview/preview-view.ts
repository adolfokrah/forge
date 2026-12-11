import { session, WebContentsView, type WebContents } from 'electron'
import { emit } from '../../lib/events'
import { getMainWindow } from '../../lib/main-window'
import type { Rect } from './rect'
import { outsideUrl, previewMayOpen, viewBounds } from './view-rules'
import { placePickBar } from './pick-bar'

// The live preview is a real browser view over Forge's window, not an iframe: the site
// runs as a top-level page, so payment pages, sign-ins and card checks work as in a
// browser. The renderer says where it goes (a placeholder's box), when it shows and
// which site; Forge's own menus and dialogs hide it (the renderer shows a still picture
// of it meanwhile). It has its own cookies and no way into Forge.

const PARTITION = 'persist:forge-preview'

let view: WebContentsView | null = null
/** The site's address the renderer asked for, and its Reload count. */
let home = ''
let reloads = 0
let shown = false
let box: Rect = { x: 0, y: 0, width: 0, height: 0 }

/** What the renderer sends: the site, where the view goes, whether it shows. */
export interface PreviewViewState {
  url: string | null
  bounds: Rect | null
  visible: boolean
  /** Goes up on Reload: the view goes back to the site's home page. */
  reload: number
}

function create(): WebContentsView | null {
  const win = getMainWindow()
  if (!win) return null
  const ses = session.fromPartition(PARTITION)
  // No camera, microphone, location, notifications or the like for sites in it.
  ses.setPermissionRequestHandler((_wc, _p, cb) => cb(false))
  ses.setPermissionCheckHandler(() => false)
  const v = new WebContentsView({
    webPreferences: {
      partition: PARTITION,
      contextIsolation: true, // SECURITY: never disable
      sandbox: true, // SECURITY: never disable
      nodeIntegration: false, // SECURITY: never enable
      webviewTag: false
    }
  })
  v.setBackgroundColor('#ffffff')
  v.setVisible(false)
  win.contentView.addChildView(v)
  const wc = v.webContents
  // The site and https pages only; anything else (files, custom schemes) stays put.
  wc.on('will-navigate', (e) => {
    if (!previewMayOpen(e.url)) e.preventDefault()
  })
  wc.on('will-redirect', (e) => {
    if (e.isMainFrame && !previewMayOpen(e.url)) e.preventDefault()
  })
  // A new window (a checkout's payment page) opens here instead.
  wc.setWindowOpenHandler(({ url }) => {
    if (previewMayOpen(url)) void wc.loadURL(url)
    return { action: 'deny' }
  })
  const said = (url: string): void => emit('preview:outside', { url: outsideUrl(url) })
  wc.on('did-navigate', (_e, url) => said(url))
  wc.on('did-navigate-in-page', (_e, url, isMainFrame) => {
    if (isMainFrame) said(url)
  })
  win.on('closed', () => {
    view = null
  })
  return v
}

/** Places, shows, hides or points the view as the renderer says. */
export function setPreviewView(s: PreviewViewState): void {
  if (!s.url) {
    view?.setVisible(false)
    shown = false
    void placePickBar(null)
    return
  }
  view ??= create()
  const win = getMainWindow()
  if (!view || !win) return
  if (s.bounds) {
    box = viewBounds(s.bounds, win.webContents.getZoomFactor())
    view.setBounds(box)
  }
  // Another site (another project), or Reload: to the site's home page.
  if (s.url !== home || s.reload !== reloads) {
    home = s.url
    reloads = s.reload
    if (previewMayOpen(home)) void view.webContents.loadURL(home)
  }
  shown = s.visible && box.width > 0 && box.height > 0
  view.setVisible(shown)
  // Select's bar floats over the preview while it shows.
  void placePickBar(shown ? box : null)
}

/** The preview's box in the window while it's on screen, else null. */
export function previewWindowBox(): Rect | null {
  return view && shown ? box : null
}

/** The preview's page, or null when there's no preview yet. */
export function previewContents(): WebContents | null {
  return view && !view.webContents.isDestroyed() ? view.webContents : null
}

/** Whether the preview is on screen now (not hidden, and not under one of Forge's menus). */
export function previewShowing(): boolean {
  return !!view && shown
}

/** The preview's box, in its own pixels (0, 0 at its top left). */
export function previewRect(): Rect {
  return { x: 0, y: 0, width: box.width, height: box.height }
}

/** A still picture of the preview (PNG data URL), shown while Forge's menus cover it. */
export async function previewSnapshot(): Promise<string | null> {
  const wc = previewContents()
  if (!wc || !box.width || !box.height) return null
  const image = await wc.capturePage()
  return image.isEmpty() ? null : image.toDataURL()
}
