import { describe, expect, it } from 'vitest'
import { cardsFor, CREATE_KINDS, MOTION_CARDS, placeholderFor, startersFor } from './create-kinds'
import { STARTER_CARDS, STARTERS } from './starters'

describe('create kinds', () => {
  it('offers web, Motion and a mobile app that is coming soon', () => {
    expect(CREATE_KINDS.map((k) => k.id)).toEqual(['web', 'motion', 'mobile'])
    expect(CREATE_KINDS.find((k) => k.id === 'mobile')?.comingSoon).toBe(true)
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
