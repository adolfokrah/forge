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

describe('motion clip', () => {
  it('plays the video, then plays it again once the title is gold', async () => {
    const { MOTION, motionVideoAt, videoSceneAt } = await import('./motion-scene')
    expect(motionVideoAt(0)).toMatchObject({ playing: false, v: 0 })
    expect(motionVideoAt(MOTION.plays[0] + 6).v).toBeCloseTo(6)
    expect(motionVideoAt(MOTION.changeDone - 0.1).gold).toBe(false)
    expect(motionVideoAt(MOTION.plays[1] + 1)).toMatchObject({ gold: true })
    expect(motionVideoAt(MOTION.plays[1] + 1).v).toBeCloseTo(1)
    expect(videoSceneAt(0)).toEqual({ index: 0, progress: 0 })
    expect(videoSceneAt(17.5)).toEqual({ index: 3, progress: 0.5 })
  })
})

describe('phone clip', () => {
  it('opens the app on the phone, orders, and places the order', async () => {
    const { PHONE, phoneScreenAt } = await import('./phone-scene')
    expect(phoneScreenAt(0)).toBe('off')
    expect(phoneScreenAt(PHONE.scanned)).toBe('splash')
    expect(phoneScreenAt(PHONE.menu)).toBe('menu')
    expect(phoneScreenAt(PHONE.orderTap + 0.5)).toBe('order')
    expect(phoneScreenAt(PHONE.placeTap + 0.5)).toBe('placed')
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

describe('pacing', () => {
  it('plays each clip slowly enough to follow', async () => {
    const { CLIP_SECONDS, PACE } = await import('./stage')
    expect(CLIP_SECONDS * PACE).toBeGreaterThanOrEqual(45)
    expect(CLIP_SECONDS * PACE).toBeLessThanOrEqual(60)
  })

  it('types at about human speed', async () => {
    const { PACE } = await import('./stage')
    const { CHAT } = await import('./chat-scene')
    const { ART } = await import('./artifacts-scene')
    const { MOTION } = await import('./motion-scene')
    const { PHONE } = await import('./phone-scene')
    const typed: [string, readonly number[]][] = [
      [CHAT.prompt, CHAT.typing],
      [CHAT.change, CHAT.changeTyping],
      [ART.prompt, ART.typing],
      [MOTION.prompt, MOTION.typing],
      [MOTION.change, MOTION.changeTyping],
      [PHONE.prompt, PHONE.typing]
    ]
    for (const [text, [start, end]] of typed)
      expect(text.length / ((end - start) * PACE)).toBeLessThanOrEqual(15)
  })

  it('shows each card for a moment before it is clicked', async () => {
    const { PACE } = await import('./stage')
    const { CHAT } = await import('./chat-scene')
    const { ART } = await import('./artifacts-scene')
    const { MOTION } = await import('./motion-scene')
    const { PHONE } = await import('./phone-scene')
    for (const [shown, clicked] of [
      [CHAT.card, CHAT.opened],
      [ART.designCard, ART.board],
      [ART.card, ART.previewTab],
      [MOTION.card, MOTION.opened],
      [PHONE.card, PHONE.opened]
    ])
      expect((clicked - shown) * PACE).toBeGreaterThanOrEqual(1.5)
  })
})

describe('camera', () => {
  for (const [id, s] of Object.entries(SCRIPTS)) {
    it(`${id}: shows the whole window while the AI works`, async () => {
      const { zoomAt } = await import('./timeline')
      expect(s.streaming.length).toBeGreaterThan(0)
      for (const [from, to] of s.streaming)
        for (let t = from; t <= to; t += 0.1) expect(zoomAt(s.camera, t)).toBeCloseTo(1, 3)
    })

    it(`${id}: eases in from the whole window before each typed message`, () => {
      const typing = (to: unknown): boolean => to === 'composer' || to === 'home-prompt'
      const starts = s.camera.filter((k, i) => typing(k.to) && !typing(s.camera[i - 1]?.to))
      expect(starts.length).toBeGreaterThan(0)
      for (const k of starts) {
        // The key before each typing beat is the whole window, so the camera eases in.
        const before = s.camera[s.camera.indexOf(k) - 1]
        expect(before.to).toBeNull()
        expect(before.zoom).toBe(1)
      }
      // Typing never zooms so far that the chat box is cut: at most 2x.
      for (const k of s.camera.filter((k) => typing(k.to))) expect(k.zoom).toBeLessThanOrEqual(2)
    })
  }
})
