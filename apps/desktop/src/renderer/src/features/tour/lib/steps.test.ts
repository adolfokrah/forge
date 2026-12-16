import { describe, expect, it } from 'vitest'
import { clipTime, moveStep, TOUR_STEPS } from './steps'

describe('TOUR_STEPS', () => {
  it('shows websites, Design, Motion, then mobile apps', () => {
    expect(TOUR_STEPS.map((s) => s.id)).toEqual(['chat', 'artifacts', 'motion', 'phone'])
    expect(TOUR_STEPS.map((s) => s.label)).toEqual([
      'Websites and web apps',
      'Design',
      'Motion',
      'Mobile apps'
    ])
  })
})

describe('moveStep', () => {
  it('moves forward and back inside the tour', () => {
    expect(moveStep(0, 1, 4)).toBe(1)
    expect(moveStep(3, 1, 4)).toBe(3)
    expect(moveStep(0, -1, 4)).toBe(0)
  })
})

describe('clipTime', () => {
  it('reads like a player', () => {
    expect(clipTime(12.7, 30)).toBe('0:12 / 0:30')
    expect(clipTime(0, 30)).toBe('0:00 / 0:30')
    expect(clipTime(75, 90)).toBe('1:15 / 1:30')
  })
})
