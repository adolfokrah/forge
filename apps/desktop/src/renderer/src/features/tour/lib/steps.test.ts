import { describe, expect, it } from 'vitest'
import { clipTime, moveStep, TOUR_STEPS } from './steps'

describe('TOUR_STEPS', () => {
  it('shows chat, Artifacts, then Connectors', () => {
    expect(TOUR_STEPS.map((s) => s.id)).toEqual(['chat', 'artifacts', 'connectors'])
  })
})

describe('moveStep', () => {
  it('moves forward and back inside the tour', () => {
    expect(moveStep(0, 1, 3)).toBe(1)
    expect(moveStep(2, 1, 3)).toBe(2)
    expect(moveStep(0, -1, 3)).toBe(0)
  })
})

describe('clipTime', () => {
  it('reads like a player', () => {
    expect(clipTime(12.7, 30)).toBe('0:12 / 0:30')
    expect(clipTime(0, 30)).toBe('0:00 / 0:30')
    expect(clipTime(75, 90)).toBe('1:15 / 1:30')
  })
})
