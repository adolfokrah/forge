import { describe, expect, it } from 'vitest'
import { recordRoute } from './record-route'

describe('recording a tour clip', () => {
  it('reads the clip from the address, and nothing else', () => {
    expect(recordRoute('#record-tour/chat')).toEqual({
      clip: 'chat',
      brand: 'bakery',
      assets: null
    })
    expect(recordRoute('#record-tour/nope')).toBeNull()
    expect(recordRoute('')).toBeNull()
  })

  it('reads the website’s hero video', () => {
    expect(recordRoute('#record-tour/hero?brand=strada')).toMatchObject({
      clip: 'hero',
      brand: 'strada'
    })
  })

  it('reads the brand and its assets folder', () => {
    const assets = 'file:///Users/me/forge/apps/website/scenes/assets/'
    expect(
      recordRoute(`#record-tour/chat?brand=strada&assets=${encodeURIComponent(assets)}`)
    ).toEqual({ clip: 'chat', brand: 'strada', assets })
    expect(recordRoute(`#record-tour/chat?brand=strada&assets=${assets}`)?.assets).toBe(assets)
  })

  it('keeps assets to a folder on this computer', () => {
    for (const bad of ['https://example.com/a/', 'file:///a/b', 'file:///a")/', 'javascript:x/'])
      expect(recordRoute(`#record-tour/chat?assets=${encodeURIComponent(bad)}`)?.assets).toBeNull()
    expect(recordRoute('#record-tour/chat?brand=other')?.brand).toBe('bakery')
  })
})
