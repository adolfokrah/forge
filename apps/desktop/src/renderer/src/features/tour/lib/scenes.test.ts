import { describe, expect, it } from 'vitest'
import { SCRIPTS } from './scenes'
import { CLIP_SECONDS } from './stage'

describe('tour clip scripts', () => {
  for (const [id, s] of Object.entries(SCRIPTS)) {
    it(`${id}: keys run in order and fit in the clip`, () => {
      for (const keys of [s.camera, s.cursor, s.chapters]) {
        const times = keys.map((k) => k.at)
        expect(times).toEqual([...times].sort((a, b) => a - b))
        expect(Math.max(...times)).toBeLessThanOrEqual(CLIP_SECONDS)
      }
      expect(s.chapters[0].at).toBe(0)
    })
  }
})

describe('chatSiteAt', () => {
  it('builds the site, then changes it, then orders', async () => {
    const { chatSiteAt, CHAT } = await import('./chat-scene')
    expect(chatSiteAt(0).nav).toBe(false)
    expect(chatSiteAt(CHAT.site.order).order).toBe(true)
    expect(chatSiteAt(CHAT.changeDone - 0.1).hours).toBe(false)
    expect(chatSiteAt(CHAT.changeDone)).toMatchObject({ hours: true, rounded: true })
    expect(chatSiteAt(CHAT.ordered).ordered).toBe(true)
  })
})

describe('connectorsAt', () => {
  it('searches, opens Resend, adds and connects it', async () => {
    const { connectorsAt, CONN } = await import('./connectors-scene')
    expect(connectorsAt(0).selected.name).toBe('Neon')
    expect(connectorsAt(CONN.typing[1]).list.map((c) => c.name)).toEqual([
      'Resend',
      'Your email (SMTP)'
    ])
    const later = connectorsAt(CONN.connected)
    expect(later.selected).toMatchObject({ name: 'Resend', added: true, accountConnected: true })
    expect(connectorsAt(CONN.features).tab).toBe('features')
    expect(connectorsAt(CONN.signIn)).toMatchObject({ tab: 'settings', signingIn: true })
  })
})

describe('artifacts clip', () => {
  it('retypes the headline, then builds the bold hero', async () => {
    const { ART, OLD_HEADLINE, NEW_HEADLINE, headlineAt, artSiteAt, boardViewAt } =
      await import('./artifacts-scene')
    expect(headlineAt(0)).toBe(OLD_HEADLINE)
    expect(headlineAt(ART.retyping[1])).toBe(NEW_HEADLINE)
    expect(artSiteAt(0).heroVariant).toBe('editorial')
    expect(artSiteAt(ART.built)).toMatchObject({ heroVariant: 'bold', headline: NEW_HEADLINE })
    expect(boardViewAt(ART.selected + 1).z).toBeGreaterThan(boardViewAt(0).z)
  })
})
