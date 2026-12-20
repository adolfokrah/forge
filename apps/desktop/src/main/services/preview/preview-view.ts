import {
  session,
  WebContentsView,
  type WebContents,
  type WebContentsViewConstructorOptions
} from 'electron'
import type { PreviewTab } from '@shared/ipc-types'
import { emit } from '../../lib/events'
import { getMainWindow } from '../../lib/main-window'
import type { Rect } from './rect'
import {
  addressToUrl,
  freshHeaders,
  onPreviewSite,
  outsideUrl,
  previewMayOpen,
  sameAddress,
  viewBounds
} from './view-rules'
import { placePickBar } from './pick-bar'
import { clearPageError, watchPageErrors } from './page-error'

// The live preview is a real browser, with tabs, over Forge's window (not an iframe):
// the site runs as a top-level page, so payment pages, sign-ins and card checks work as
// in a browser. The person's site has its own tab while it runs (the first one); other
// tabs open with or without it (a page opening a new window, or "+"). The renderer says where the preview goes (a placeholder's box), when it shows
// and which site; Forge's own menus and dialogs hide it (the renderer shows a still
// picture meanwhile). Tabs share their own cookies and have no way into Forge.

/** The preview's own cookies and storage (hidden pages for the AI share them too). */
export const PREVIEW_PARTITION = 'persist:forge-preview'
const PARTITION = PREVIEW_PARTITION
/** More tabs than this and the oldest extra one closes (a page can't flood Forge). */
const MAX_TABS = 8

interface Tab {
  id: number
  view: WebContentsView
}

let tabs: Tab[] = []
let active = 0
let nextId = 1
/** The site's own tab, while the site runs. */
let siteId: number | null = null
/** Whose tabs these are (the project); another project's tabs close. */
let scope = ''
let hooked = false
/** The site's address the renderer asked for, and its Reload count. */
let home = ''
let reloads = 0
let shown = false
let box: Rect = { x: 0, y: 0, width: 0, height: 0 }

/** What the renderer sends: the site, where the preview goes, whether it shows. */
export interface PreviewViewState {
  url: string | null
  bounds: Rect | null
  visible: boolean
  /** Goes up on Reload: the site's tab goes back to its home page. */
  reload: number
  /** The project the preview belongs to: switching projects closes the last one's tabs. */
  scope: string
}

/**
 * A tab's page while it's alive. A page that crashed or is closing can leave its view with no
 * page at all (Electron hands back undefined), which the checks below must not trip over.
 */
function livePage(t: Tab | undefined): WebContents | null {
  const wc = t?.view.webContents as WebContents | undefined
  return wc && !wc.isDestroyed() ? wc : null
}

const activeTab = (): Tab | undefined => tabs.find((t) => t.id === active)
const siteTab = (): Tab | undefined => tabs.find((t) => t.id === siteId)

/** The preview's tabs and which one shows, as the renderer and the AI see them. */
export function previewTabState(): { tabs: PreviewTab[]; active: number } {
  return {
    active,
    tabs: tabs.map((t) => {
      const wc = livePage(t)
      const url = wc ? wc.getURL() : ''
      return {
        id: t.id,
        site: t.id === siteId,
        title: (wc ? wc.getTitle() : '') || url,
        url,
        loading: !!wc && wc.isLoading(),
        canGoBack: !!wc && wc.navigationHistory.canGoBack(),
        canGoForward: !!wc && wc.navigationHistory.canGoForward()
      }
    })
  }
}

/** Tells the renderer the tabs (titles, addresses, which is active). */
function report(): void {
  emit('preview:tabs', previewTabState())
}

/** Shows only the active tab, in the preview's box (and Select's bar over it). */
function layout(): void {
  for (const t of tabs) {
    t.view.setBounds(box)
    t.view.setVisible(shown && t.id === active)
  }
  void placePickBar(shown ? box : null)
}

/**
 * A tab's view. `made`: what Chromium passes for a window.open (it carries the page it
 * already made), so the opener gets a real window back and doesn't fall back to leaving
 * the site itself.
 */
function openView(url: string | null, made?: WebContentsViewConstructorOptions): Tab | null {
  const win = getMainWindow()
  if (!win) return null
  const ses = session.fromPartition(PARTITION)
  // No camera, microphone, location, notifications or the like for pages in it.
  ses.setPermissionRequestHandler((_wc, _p, cb) => cb(false))
  ses.setPermissionCheckHandler(() => false)
  // The person's site is never cached: the AI changes its files, and a reload must show them.
  ses.webRequest.onHeadersReceived((d, cb) =>
    cb({ responseHeaders: freshHeaders(d.url, d.responseHeaders) })
  )
  const view = new WebContentsView({
    ...made,
    webPreferences: {
      ...made?.webPreferences,
      partition: PARTITION,
      // The site keeps running (videos, animations) while a menu of Forge's covers it.
      backgroundThrottling: false,
      contextIsolation: true, // SECURITY: never disable
      sandbox: true, // SECURITY: never disable
      nodeIntegration: false, // SECURITY: never enable
      webviewTag: false
    }
  })
  view.setBackgroundColor('#ffffff')
  view.setVisible(false)
  win.contentView.addChildView(view)
  const tab: Tab = { id: nextId++, view }
  const wc = view.webContents
  // The site and https pages only; anything else (files, custom schemes) stays put.
  wc.on('will-navigate', (e) => {
    if (!previewMayOpen(e.url)) e.preventDefault()
  })
  wc.on('will-redirect', (e) => {
    if (e.isMainFrame && !previewMayOpen(e.url)) e.preventDefault()
  })
  // A new window (a checkout's payment page, a link with target=_blank) opens a tab,
  // handed back to the page as its window.
  wc.setWindowOpenHandler(({ url: to }) => {
    if (!previewMayOpen(to)) return { action: 'deny' }
    return {
      action: 'allow',
      createWindow: (options) => {
        const t = addTab(null, options as WebContentsViewConstructorOptions)
        if (!t) throw new Error('No preview window.')
        return t.view.webContents
      }
    }
  })
  const changed = (): void => report()
  watchPageErrors(wc, () => tab === siteTab())
  wc.on('did-navigate', (_e, to) => {
    if (tab === siteTab()) emit('preview:outside', { url: outsideUrl(to) })
    changed()
  })
  wc.on('did-navigate-in-page', (_e, to, isMainFrame) => {
    if (isMainFrame && tab === siteTab()) emit('preview:outside', { url: outsideUrl(to) })
    changed()
  })
  wc.on('page-title-updated', changed)
  wc.on('did-start-loading', changed)
  wc.on('did-stop-loading', changed)
  if (url) void wc.loadURL(url)
  return tab
}

function closeView(t: Tab): void {
  getMainWindow()?.contentView.removeChildView(t.view)
  livePage(t)?.close()
}

/** Adds a tab (loading `url`, or a window.open's page) and shows it (unless `behind`). */
function addTab(
  url: string | null,
  made?: WebContentsViewConstructorOptions,
  behind = false
): Tab | null {
  const tab = openView(url, made)
  if (!tab) return null
  tabs.push(tab)
  // Too many: the oldest tab that isn't the site goes.
  if (tabs.length > MAX_TABS) {
    const i = tabs.findIndex((t) => t.id !== siteId)
    closeView(tabs.splice(i, 1)[0])
  }
  if (!behind || !activeTab()) active = tab.id
  layout()
  report()
  return tab
}

/**
 * Opens a page in a new tab and shows it, or shows the tab that already has that
 * address (any tab, the site's too). `behind`: opens it without showing it (and leaves
 * an open one where it is). Returns the tab's id.
 */
export function openTab(url: string, behind = false): number | null {
  if (!previewMayOpen(url) || !hookWindow()) return null
  const open = tabs.find((t) => sameAddress(livePage(t)?.getURL() ?? '', url))
  if (open) {
    if (!behind) switchTab(open.id)
    return open.id
  }
  return addTab(url, undefined, behind)?.id ?? null
}

/** A blank new tab, shown, for the person to type an address into (with or without the site). */
export function newTab(): number | null {
  if (!hookWindow()) return null
  return addTab(null)?.id ?? null
}

/** Goes to what the person typed in a tab's address field (the site's tab too). */
export function tabGo(id: number, typed: string): boolean {
  const i = tabs.findIndex((t) => t.id === id)
  const url = addressToUrl(typed)
  if (i < 0 || !previewMayOpen(url)) return false
  void tabs[i].view.webContents.loadURL(url)
  return true
}

/** Shows another tab. */
export function switchTab(id: number): boolean {
  if (!tabs.some((t) => t.id === id)) return false
  active = id
  layout()
  report()
  return true
}

/** Closes a tab (never the site's own: it closes when the site stops); the next one shows. */
export function closeTab(id: number): boolean {
  const i = tabs.findIndex((t) => t.id === id)
  if (i < 0 || id === siteId) return false
  closeView(tabs[i])
  tabs.splice(i, 1)
  if (active === id) active = tabs[Math.min(i, tabs.length - 1)]?.id ?? 0
  layout()
  report()
  return true
}

/** Back, forward or reload in the active tab. */
export function tabNav(action: 'back' | 'forward' | 'reload'): void {
  const nav = activeTab()?.view.webContents.navigationHistory
  const wc = activeTab()?.view.webContents
  if (!wc || !nav) return
  if (action === 'back' && nav.canGoBack()) nav.goBack()
  else if (action === 'forward' && nav.canGoForward()) nav.goForward()
  else if (action === 'reload') wc.reload()
}

/**
 * Reloads the site's tab, skipping the cache, when it shows `siteUrl` (the AI just changed
 * the site's files; most changes show by themselves, some only after a reload).
 */
export function refreshSite(siteUrl: string): void {
  const wc = siteContents()
  if (!wc || !home || new URL(home).origin !== new URL(siteUrl).origin) return
  if (wc.getURL() && outsideUrl(wc.getURL()) === null) wc.reloadIgnoringCache()
}

/** The tabs, for the AI. */
export function previewTabs(): { tabs: PreviewTab[]; active: number } {
  report()
  return previewTabState()
}

/** Hooks Forge's window once: its own page reloading or crashing hides the preview. */
function hookWindow(): boolean {
  const win = getMainWindow()
  if (!win) return false
  if (hooked) return true
  hooked = true
  win.once('closed', forgetPreviewTabs)
  // Forge's own page reloading (or crashing) can't say "hide": main hides the preview
  // itself until the page shows it again.
  const hide = (): void => {
    shown = false
    layout()
  }
  win.webContents.on('did-start-navigation', (e) => {
    if (e.isMainFrame && !e.isSameDocument) hide()
  })
  win.webContents.on('render-process-gone', hide)
  return true
}

/** Closes every tab (another project's preview is showing now). */
function closeAll(): void {
  for (const t of tabs) closeView(t)
  tabs = []
  siteId = null
  active = 0
  home = ''
  clearPageError()
}

/**
 * Places, shows, hides or points the preview as the renderer says. `url` is the site while
 * it runs (its tab opens, or goes home on Reload); without it the site's tab closes and the
 * other tabs stay.
 */
export function setPreviewView(s: PreviewViewState): void {
  const win = getMainWindow()
  if (!win || !hookWindow()) return
  if (s.scope !== scope) {
    closeAll()
    scope = s.scope
  }
  if (s.bounds) box = viewBounds(s.bounds, win.webContents.getZoomFactor())
  if (s.url && (s.url !== home || s.reload !== reloads || !siteTab())) {
    let site = siteTab()
    if (!site) {
      site = openView(null) ?? undefined
      if (!site) return
      tabs.unshift(site)
      siteId = site.id
    }
    if (s.url !== home) clearPageError()
    home = s.url
    reloads = s.reload
    active = site.id
    if (previewMayOpen(home)) void site.view.webContents.loadURL(home)
    report()
  } else if (!s.url && siteTab()) {
    // The site stopped: its tab goes; pages opened in other tabs stay.
    const site = siteTab()!
    closeView(site)
    tabs = tabs.filter((t) => t !== site)
    siteId = null
    home = ''
    if (active === site.id) active = tabs[0]?.id ?? 0
    report()
  }
  shown = s.visible && !!activeTab() && box.width > 0 && box.height > 0
  layout()
}

/** The active tab's page, or null when there's no preview yet. */
export function previewContents(): WebContents | null {
  return livePage(activeTab())
}

/** The person's site's tab, or null while it isn't running. */
export function siteContents(): WebContents | null {
  return livePage(siteTab())
}

/** Shows the site's tab (Select and page tools work on the site). */
export function showSiteTab(): void {
  const t = siteTab()
  if (t && active !== t.id) switchTab(t.id)
}

/**
 * Shows a tab that's on the site at `siteUrl` (the one showing first, then the site's own,
 * then any other) and returns its page, or null when no tab is on the site.
 */
export function showTabOnSite(siteUrl: string): WebContents | null {
  const on = (t: Tab | undefined): boolean =>
    !!t && !!livePage(t) && onPreviewSite(livePage(t)!.getURL(), siteUrl)
  const shownTab = activeTab()
  const site = siteTab()
  const t = on(shownTab) ? shownTab : on(site) ? site : tabs.find(on)
  if (!t) return null
  if (active !== t.id) switchTab(t.id)
  return t.view.webContents
}

/** The project whose site the preview shows (its tabs belong to it). */
export function previewScope(): string {
  return scope
}

/** Whether the preview is on screen now (not hidden, and not under one of Forge's menus). */
export function previewShowing(): boolean {
  return !!activeTab() && shown
}

/** The preview's box, in its own pixels (0, 0 at its top left). */
export function previewRect(): Rect {
  return { x: 0, y: 0, width: box.width, height: box.height }
}

/** The preview's box in the window while it's on screen, else null. */
export function previewWindowBox(): Rect | null {
  return activeTab() && shown ? box : null
}

/**
 * A picture of the active tab (JPEG data URL), shown while Forge's menus cover it; taken
 * again and again meanwhile, so the site keeps moving under the menu. It stays hidden.
 */
export async function previewSnapshot(): Promise<string | null> {
  const wc = previewContents()
  if (!wc || !box.width || !box.height) return null
  const image = await wc.capturePage(undefined, { stayHidden: true })
  return image.isEmpty() ? null : `data:image/jpeg;base64,${image.toJPEG(85).toString('base64')}`
}

/** Forgets the tabs when Forge's window closes. */
export function forgetPreviewTabs(): void {
  clearPageError()
  tabs = []
  siteId = null
  active = 0
  home = ''
  hooked = false
}
