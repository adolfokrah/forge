import { describe, expect, it } from 'vitest'
import {
  cardsFor,
  CREATE_KINDS,
  MOBILE_CARDS,
  MOTION_CARDS,
  placeholderFor,
  startersFor
} from './create-kinds'
import { STARTER_CARDS, STARTERS } from './starters'

describe('create kinds', () => {
  it('offers a design, a website, Motion and a mobile app', () => {
    expect(CREATE_KINDS.map((k) => k.id)).toEqual(['design', 'web', 'motion', 'mobile'])
    expect(CREATE_KINDS.some((k) => k.comingSoon)).toBe(false)
  })

  it('has phone app starters', () => {
    expect(cardsFor('mobile')).toBe(MOBILE_CARDS)
    expect(placeholderFor('mobile', false)).toMatch(/app/)
  })

  it('swaps the starters and example for Motion', () => {
    expect(cardsFor('web')).toBe(STARTER_CARDS)
    expect(cardsFor('motion')).toBe(MOTION_CARDS)
    expect(startersFor('web')).toBe(STARTERS)
    expect(startersFor('motion')[0][0]).toBe('Launch film')
    expect(placeholderFor('motion', false)).toMatch(/video/)
    expect(placeholderFor('web', true)).toMatch(/do with it/)
  })
})
