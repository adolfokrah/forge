import { beforeEach, describe, expect, it, vi } from 'vitest'

const shown: { title: string; body: string; click?: () => void }[] = []
vi.mock('electron', () => ({
  Notification: class {
    static isSupported = (): boolean => true
    private entry: { title: string; body: string; click?: () => void }
    constructor(o: { title: string; body: string }) {
      this.entry = { ...o }
    }
    on(_e: 'click', cb: () => void): void {
      this.entry.click = cb
    }
    show(): void {
      shown.push(this.entry)
    }
  }
}))
const emitted: unknown[] = []
vi.mock('../../lib/events', () => ({ emit: (_e: string, p: unknown) => emitted.push(p) }))
let focused = false
const win = {
  isFocused: () => focused,
  isDestroyed: () => false,
  isMinimized: () => false,
  restore: vi.fn(),
  show: vi.fn(),
  focus: vi.fn()
}
vi.mock('../../lib/main-window', () => ({ getMainWindow: () => win }))
let on = true
vi.mock('../settings/app-settings', () => ({ getAppSettings: () => ({ notifyWhenDone: on }) }))

const { notifyReplyDone, setChatOnScreen } = await import('./notify')
const ref = { projectId: 'p', chatId: 'c', projectName: 'Bakery' }

describe('notifications when a chat finishes', () => {
  beforeEach(() => {
    shown.length = 0
    emitted.length = 0
    focused = false
    on = true
    setChatOnScreen(null)
  })

  it('says a reply is done with its summary, and a click opens that chat', () => {
    notifyReplyDone(ref, '\n**Added** the menu page.\nMore.')
    expect(shown).toMatchObject([{ title: 'Done in Bakery', body: 'Added the menu page.' }])
    shown[0].click?.()
    expect(win.focus).toHaveBeenCalled()
    expect(emitted).toEqual([{ projectId: 'p', chatId: 'c' }])
  })

  it('notifies while Forge is in front but another chat is on screen', () => {
    focused = true
    setChatOnScreen('other')
    notifyReplyDone(ref, 'Done.')
    expect(shown).toHaveLength(1)
  })

  it('stays quiet while that chat is on screen, or with the setting off', () => {
    focused = true
    setChatOnScreen('c')
    notifyReplyDone(ref, 'Done.')
    focused = false
    on = false
    notifyReplyDone(ref, 'Done.')
    expect(shown).toEqual([])
  })
})
