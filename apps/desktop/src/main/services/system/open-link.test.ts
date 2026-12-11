import { beforeEach, describe, expect, it, vi } from 'vitest'

const openExternal = vi.fn<(u: string) => Promise<void>>(async () => undefined)
vi.mock('electron', () => ({ shell: { openExternal: (u: string) => openExternal(u) } }))
const emitted: unknown[] = []
vi.mock('../../lib/events', () => ({ emit: (_e: string, p: unknown) => emitted.push(p) }))
let win: object | null = {}
vi.mock('../../lib/main-window', () => ({ getMainWindow: () => win }))
const openTab = vi.fn<(u: string) => number | null>(() => 2)
vi.mock('../preview/preview-view', () => ({ openTab: (u: string) => openTab(u) }))

const { openLink, openLinkIn } = await import('./open-link')

describe('links from Forge’s own UI', () => {
  beforeEach(() => {
    emitted.length = 0
    openExternal.mockClear()
    win = {}
  })

  it('asks the person where to open a web link', () => {
    openLink('https://docs.stripe.com/')
    expect(emitted).toEqual([{ url: 'https://docs.stripe.com/' }])
    expect(openExternal).not.toHaveBeenCalled()
  })

  it('opens straight in the browser with no window to ask, and never non-https links', () => {
    win = null
    openLink('https://docs.stripe.com/')
    expect(openExternal).toHaveBeenCalledWith('https://docs.stripe.com/')
    openLink('file:///etc/passwd')
    expect(openExternal).toHaveBeenCalledTimes(1)
  })

  it('opens where chosen: a preview tab, or the person’s browser', async () => {
    expect(await openLinkIn('https://stripe.com', 'forge')).toBe(true)
    expect(openTab).toHaveBeenCalledWith('https://stripe.com')
    openTab.mockReturnValueOnce(null)
    expect(await openLinkIn('https://stripe.com', 'forge')).toBe(false)
    expect(await openLinkIn('https://stripe.com', 'external')).toBe(true)
    expect(openExternal).toHaveBeenCalledWith('https://stripe.com')
    expect(await openLinkIn('http://example.com', 'external')).toBe(false)
  })
})
