import { EventEmitter } from 'events'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// A small stand-in for Electron's views, enough to drive the tab manager.
class FakeContents extends EventEmitter {
  url = ''
  title = ''
  destroyed = false
  openHandler:
    ((d: { url: string }) => { action: string; createWindow?: (o: object) => unknown }) | null =
    null
  navigationHistory = {
    canGoBack: () => true,
    goBack: vi.fn(),
    canGoForward: () => false,
    goForward: vi.fn()
  }
  loadURL = vi.fn(async (u: string) => {
    this.url = u
  })
  getURL = (): string => this.url
  getTitle = (): string => this.title
  isLoading = (): boolean => false
  isDestroyed = (): boolean => this.destroyed
  close = (): void => {
    this.destroyed = true
  }
  reload = vi.fn()
  setWindowOpenHandler(h: FakeContents['openHandler']): void {
    this.openHandler = h
  }
}
const views: { webContents: FakeContents; visible: boolean; bounds: object }[] = []
vi.mock('electron', () => ({
  session: {
    fromPartition: () => ({
      setPermissionRequestHandler: vi.fn(),
      setPermissionCheckHandler: vi.fn(),
      webRequest: { onHeadersReceived: vi.fn() }
    })
  },
  WebContentsView: class {
    webContents = new FakeContents()
    visible = true
    bounds = {}
    constructor() {
      views.push(this as never)
    }
    setBackgroundColor(): void {
      // Colour doesn't matter here.
    }
    setVisible(v: boolean): void {
      this.visible = v
    }
    setBounds(b: object): void {
      this.bounds = b
    }
  }
}))
const emitted: { event: string; payload: unknown }[] = []
vi.mock('../../lib/events', () => ({
  emit: (event: string, payload: unknown) => emitted.push({ event, payload })
}))
const win = {
  contentView: { addChildView: vi.fn(), removeChildView: vi.fn() },
  webContents: Object.assign(new EventEmitter(), { getZoomFactor: () => 1 }),
  once: vi.fn()
}
vi.mock('../../lib/main-window', () => ({ getMainWindow: () => win }))
vi.mock('./pick-bar', () => ({ placePickBar: vi.fn(async () => undefined) }))

const pv = await import('./preview-view')

const SITE = 'http://localhost:5173/'
const box = { x: 10, y: 20, width: 800, height: 600 }
const show = (reload = 0): void =>
  pv.setPreviewView({ url: SITE, bounds: box, visible: true, reload, scope: 'p1' })
const lastTabs = (): { tabs: { id: number; site: boolean }[]; active: number } =>
  [...emitted].reverse().find((e) => e.event === 'preview:tabs')!.payload as never

describe('the preview’s browser tabs', () => {
  beforeEach(() => {
    pv.forgetPreviewTabs()
    views.length = 0
    emitted.length = 0
  })

  it('opens the site in tab 1, in the preview’s box', () => {
    show()
    expect(views).toHaveLength(1)
    expect(views[0].webContents.loadURL).toHaveBeenCalledWith(SITE)
    expect(views[0].bounds).toEqual(box)
    expect(views[0].visible).toBe(true)
    expect(pv.previewShowing()).toBe(true)
    expect(pv.siteContents()).toBe(views[0].webContents)
  })

  it('opens, switches and closes tabs; only the shown one is visible', () => {
    show()
    const id = pv.openTab('https://pay.example.com/c/1')!
    expect(views[1].webContents.loadURL).toHaveBeenCalledWith('https://pay.example.com/c/1')
    expect(views.map((v) => v.visible)).toEqual([false, true])
    expect(pv.previewContents()).toBe(views[1].webContents)
    expect(lastTabs().active).toBe(id)

    pv.switchTab(lastTabs().tabs[0].id)
    expect(views.map((v) => v.visible)).toEqual([true, false])

    expect(pv.closeTab(id)).toBe(true)
    expect(views[1].webContents.destroyed).toBe(true)
    expect(lastTabs().tabs).toHaveLength(1)
  })

  it('never closes the site’s own tab', () => {
    show()
    expect(pv.closeTab(lastTabs().tabs[0].id)).toBe(false)
  })

  it('refuses addresses that aren’t the site or https', () => {
    show()
    expect(pv.openTab('http://example.com/')).toBeNull()
    expect(pv.openTab('file:///etc/passwd')).toBeNull()
  })

  it('keeps at most 8 tabs, dropping the oldest extra one', () => {
    show()
    for (let i = 0; i < 9; i++) pv.openTab(`https://example.com/${i}`)
    const { tabs } = lastTabs()
    expect(tabs).toHaveLength(8)
    expect(tabs[0].site).toBe(true)
  })

  it('opens a page’s window.open in a new tab, handed back as its window', () => {
    show()
    const r = views[0].webContents.openHandler!({ url: 'https://pay.example.com/x' })
    expect(r.action).toBe('allow')
    const made = r.createWindow!({})
    expect(made).toBe(views[1].webContents)
    expect(views[0].webContents.openHandler!({ url: 'file:///x' }).action).toBe('deny')
  })

  it('types an address into any tab, the site’s too, and opens a blank new tab', () => {
    show()
    const id = pv.newTab()!
    expect(views[1].webContents.loadURL).not.toHaveBeenCalled()
    expect(pv.tabGo(id, 'stripe.com/docs')).toBe(true)
    expect(views[1].webContents.loadURL).toHaveBeenCalledWith('https://stripe.com/docs')
    expect(pv.tabGo(lastTabs().tabs[0].id, 'localhost:3000/about')).toBe(true)
    expect(views[0].webContents.loadURL).toHaveBeenLastCalledWith('http://localhost:3000/about')
    expect(pv.tabGo(999, 'stripe.com')).toBe(false)
  })

  it('says when the site’s tab is outside the site', () => {
    show()
    views[0].webContents.emit('did-navigate', {}, 'https://checkout.example.com/p')
    expect(emitted).toContainEqual({
      event: 'preview:outside',
      payload: { url: 'https://checkout.example.com/p' }
    })
  })

  it('hides when told, and when Forge’s own page reloads', () => {
    show()
    pv.setPreviewView({ url: SITE, bounds: box, visible: false, reload: 0, scope: 'p1' })
    expect(views[0].visible).toBe(false)
    show()
    win.webContents.emit('did-start-navigation', { isMainFrame: true, isSameDocument: false })
    expect(views[0].visible).toBe(false)
    expect(pv.previewShowing()).toBe(false)
  })

  it('goes home on Reload, and closes every tab for another project', () => {
    show()
    pv.openTab('https://example.com/')
    show(1)
    expect(views[0].webContents.loadURL).toHaveBeenCalledTimes(2)
    expect(lastTabs().active).toBe(lastTabs().tabs[0].id)
    pv.setPreviewView({
      url: 'http://localhost:4000/',
      bounds: box,
      visible: true,
      reload: 1,
      scope: 'p2'
    })
    expect(lastTabs().tabs).toHaveLength(1)
    expect(views[1].webContents.destroyed).toBe(true)
  })

  it('opens browser tabs with no site running', () => {
    pv.setPreviewView({ url: null, bounds: box, visible: true, reload: 0, scope: 'p1' })
    const id = pv.newTab()!
    expect(lastTabs().tabs).toEqual([expect.objectContaining({ id, site: false })])
    pv.setPreviewView({ url: null, bounds: box, visible: true, reload: 0, scope: 'p1' })
    expect(views[0].visible).toBe(true)
    expect(pv.closeTab(id)).toBe(true)
  })

  it('closes the site’s tab when the site stops, keeping the others', () => {
    show()
    const id = pv.openTab('https://example.com/')!
    pv.setPreviewView({ url: null, bounds: box, visible: true, reload: 0, scope: 'p1' })
    expect(views[0].webContents.destroyed).toBe(true)
    expect(lastTabs().tabs).toEqual([expect.objectContaining({ id, site: false })])
    // It comes back first when the site runs again.
    show()
    expect(lastTabs().tabs[0].site).toBe(true)
  })

  it('shows the tab that already has an address instead of opening another', () => {
    show()
    const id = pv.openTab('https://stripe.com/docs')!
    pv.switchTab(lastTabs().tabs[0].id)
    expect(pv.openTab('https://stripe.com/docs/')).toBe(id)
    expect(lastTabs().tabs).toHaveLength(2)
    expect(lastTabs().active).toBe(id)
    // The site's own address goes to tab 1.
    views[0].webContents.url = SITE
    expect(pv.openTab(SITE)).toBe(lastTabs().tabs[0].id)
    expect(lastTabs().tabs).toHaveLength(2)
  })

  it('lists a tab whose page is gone instead of throwing', () => {
    show()
    pv.openTab('https://example.com/1')
    // A crashed or closing page leaves its view with no page at all.
    ;(views[1] as { webContents: unknown }).webContents = undefined
    const state = pv.previewTabState()
    expect(state.tabs).toHaveLength(2)
    expect(state.tabs[1]).toMatchObject({ url: '', loading: false, canGoBack: false })
    expect(pv.openTab('https://example.com/2')).not.toBeNull()
  })

  it('returns the current tabs without needing a new event', () => {
    show()
    const id = pv.openTab('https://example.com/1')!
    emitted.length = 0
    const state = pv.previewTabState()
    expect(state.tabs).toHaveLength(2)
    expect(state.tabs[0].site).toBe(true)
    expect(state.active).toBe(id)
    expect(emitted).toHaveLength(0)
  })
})
