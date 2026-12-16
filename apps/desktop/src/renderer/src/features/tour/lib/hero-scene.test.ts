import { describe, expect, it } from 'vitest'
import {
  HERO,
  HERO_FRAMES,
  HERO_SCRIPT,
  heroBuildAt,
  heroFilmAt,
  heroPhoneAt,
  heroTabAt,
  heroTabsAt
} from './hero-scene'
import { STRADA_FILM, STRADA_FILM_LENGTH, stradaShotAt } from './strada-film'
import { zoomAt } from './timeline'

const s = HERO_SCRIPT

describe('the hero video script', () => {
  it('runs in order, fits its length, and is about a minute', () => {
    for (const keys of [s.camera, s.cursor, s.chapters]) {
      const times = keys.map((k) => k.at)
      expect(times).toEqual([...times].sort((a, b) => a - b))
      expect(Math.max(...times)).toBeLessThanOrEqual(HERO.length)
    }
    expect(HERO.length).toBeGreaterThanOrEqual(60)
    expect(HERO.length).toBeLessThanOrEqual(80)
    expect(s.chapters.map((c) => c.label)).toEqual([
      'Design',
      'Website',
      'Mobile app',
      'Launch video'
    ])
  })

  it('types at about human speed', () => {
    for (const a of [HERO.design, HERO.video])
      expect(a.prompt.length / (a.typing[1] - a.typing[0])).toBeLessThanOrEqual(15)
  })

  it('shows each card for a moment before it is clicked', () => {
    for (const a of [HERO.design, HERO.website, HERO.mobile, HERO.video])
      expect(a.opened - a.card).toBeGreaterThanOrEqual(1.2)
  })

  it('shows the whole window while the AI works', () => {
    for (const [from, to] of s.streaming)
      for (let t = from; t <= to; t += 0.1) expect(zoomAt(s.camera, t)).toBeCloseTo(1, 3)
  })

  it('eases in from the whole window before each typed message, never past 2x', () => {
    const typed = (to: unknown): boolean => to === 'composer' || to === 'home-prompt'
    const starts = s.camera.filter((k, i) => typed(k.to) && !typed(s.camera[i - 1]?.to))
    expect(starts.map((k) => k.to)).toEqual(['home-prompt', 'composer'])
    for (const k of starts) expect(s.camera[s.camera.indexOf(k) - 1].to).toBeNull()
    for (const k of s.camera) expect(k.zoom).toBeLessThanOrEqual(2)
  })

  it('ends on the whole window, held for a moment without fading', () => {
    const last = s.camera.at(-1)!
    expect(last.to).toBeNull()
    expect(HERO.length - last.at).toBeGreaterThanOrEqual(1.5)
    expect(s.holdEnd).toBe(true)
  })
})

describe('the hero video story', () => {
  it('sketches the whole site as pages', () => {
    expect(HERO_FRAMES.map((f) => f.name)).toEqual(['Home', 'Shop', 'Product', 'Bag'])
  })

  it('builds the same pages as the website, then as the mobile app', () => {
    expect(heroBuildAt(HERO.website.buildOpen + 0.1)).toEqual({ open: true, as: 'site' })
    expect(heroBuildAt(HERO.mobile.pickAs + 0.1)).toEqual({ open: true, as: 'app' })
    expect(heroBuildAt(HERO.mobile.started).open).toBe(false)
    expect(HERO.website.ask).toContain('Home, Shop, Product, Bag')
    expect(HERO.mobile.ask).toContain('mobile app')
  })

  it('opens tabs only as their cards are clicked, going back to Design for the app', () => {
    expect(heroTabsAt(0)).toEqual([])
    expect(heroTabAt(HERO.design.opened)).toBe('artifacts')
    expect(heroTabAt(HERO.website.opened)).toBe('site')
    expect(heroTabAt(HERO.mobile.designTab)).toBe('artifacts')
    expect(heroTabAt(HERO.mobile.opened)).toBe('phone')
    expect(heroTabsAt(HERO.length)).toEqual(['artifacts', 'site', 'phone', 'motion'])
    expect(heroTabAt(HERO.length)).toBe('motion')
  })

  it('opens a pair on the phone, then adds it to the bag', () => {
    expect(heroPhoneAt(HERO.mobile.scanned)).toBe('shop')
    expect(heroPhoneAt(HERO.mobile.product)).toBe('product')
    expect(heroPhoneAt(HERO.mobile.added)).toBe('added')
  })

  it('plays the promo once, ending on its offer card', () => {
    expect(heroFilmAt(HERO.video.plays - 1, STRADA_FILM_LENGTH)).toBe(0)
    const end = heroFilmAt(HERO.length, STRADA_FILM_LENGTH)
    expect(stradaShotAt(end).shot.kind).toBe('end')
    // The end card, its sticker popped, holds on the final full shot for 1.5s or more.
    const settled = HERO.video.plays + STRADA_FILM.at(-1)!.at + 1.3
    expect(HERO.length - settled).toBeGreaterThanOrEqual(1.5)
    expect(s.camera.at(-1)!.at).toBeLessThanOrEqual(settled)
  })
})

describe('the close look at the board', () => {
  it('fills the stage with the row of pages without cropping it, while the AI is idle', async () => {
    const { HERO_BOARD_LOOKS, HERO_ROW, heroBoardAt } = await import('./hero-scene')
    const { STAGE_WIDTH } = await import('./stage')
    for (const [from, to] of HERO_BOARD_LOOKS) {
      const keys = s.camera.filter((k) => k.at >= from && k.at <= to)
      expect(keys.length).toBeGreaterThanOrEqual(2)
      for (const k of keys) {
        expect(k.to).toBe('board-row')
        // The row, zoomed, still fits across the stage with a margin.
        const rowOnScreen = HERO_ROW.width * heroBoardAt(from).z * k.zoom
        expect(rowOnScreen).toBeLessThanOrEqual(STAGE_WIDTH * 0.95)
        expect(rowOnScreen).toBeGreaterThanOrEqual(STAGE_WIDTH * 0.75)
      }
      expect(to - from).toBeGreaterThanOrEqual(1.5)
      for (const [a, b] of s.streaming) expect(to <= a || from >= b).toBe(true)
    }
  })
})
