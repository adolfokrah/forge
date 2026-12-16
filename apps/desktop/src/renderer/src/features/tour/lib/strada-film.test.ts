import { describe, expect, it } from 'vitest'
import { STRADA_FILM, STRADA_FILM_LENGTH, stradaShotAt, stradaWipeAt } from './strada-film'

describe('the Strada promo ad', () => {
  it('cuts through its shots in order and ends on the end card', () => {
    const times = STRADA_FILM.map((s) => s.at)
    expect(times).toEqual([...times].sort((a, b) => a - b))
    expect(stradaShotAt(0).shot.kind).toBe('open')
    expect(stradaShotAt(STRADA_FILM_LENGTH - 0.01).shot.kind).toBe('end')
    expect(stradaShotAt(3).local).toBeCloseTo(3 - 2.05)
  })

  it('covers every cut with a wipe, and nothing else', () => {
    for (const s of STRADA_FILM.slice(1)) {
      const w = stradaWipeAt(s.at)
      expect(w?.progress).toBeCloseTo(0.5)
    }
    expect(stradaWipeAt(1)).toBeNull()
    expect(stradaWipeAt(12)).toBeNull()
  })
})
