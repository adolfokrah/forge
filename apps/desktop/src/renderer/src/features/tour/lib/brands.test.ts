import { describe, expect, it } from 'vitest'
import { BRANDS, brandOf } from './brands'
import { CHAT } from './chat-scene'
import { PACE } from './stage'
import { STRADA_BUILT, stradaPhoto, stradaSiteAt } from './strada'

describe('the websites clip brands', () => {
  it('defaults to the bakery', () => {
    expect(brandOf(undefined).id).toBe('bakery')
    expect(brandOf('nope').id).toBe('bakery')
    expect(brandOf('strada').project).toBe('Strada')
  })

  it('types each brand at about human speed', () => {
    for (const b of Object.values(BRANDS)) {
      expect(b.prompt.length / ((CHAT.typing[1] - CHAT.typing[0]) * PACE)).toBeLessThanOrEqual(15)
      expect(
        b.change.length / ((CHAT.changeTyping[1] - CHAT.changeTyping[0]) * PACE)
      ).toBeLessThanOrEqual(15)
    }
  })

  it('works through the same beats for every brand', () => {
    for (const b of Object.values(BRANDS)) {
      expect(b.todos.map((x) => x.at)).toEqual(CHAT.todos.map((x) => x.at))
      expect(b.changeSteps.map((x) => x.at)).toEqual(CHAT.changeSteps.map((x) => x.at))
    }
  })
})

describe('Strada', () => {
  it('builds the shop, then changes it, then adds a pair to the bag', () => {
    expect(stradaSiteAt(0).nav).toBe(false)
    expect(stradaSiteAt(CHAT.site.menu).grid).toBe(true)
    expect(stradaSiteAt(CHAT.changeDone)).toMatchObject({ rounded: true, returns: true })
    expect(stradaSiteAt(CHAT.ordered).added).toBe(true)
    expect(STRADA_BUILT.added).toBe(false)
  })

  it('loads photos only from a recording’s assets folder', () => {
    expect(stradaPhoto(null, 'hero.jpg')).toBeUndefined()
    expect(stradaPhoto('file:///a/', 'hero.jpg')).toBe('url("file:///a/hero.jpg")')
  })
})
