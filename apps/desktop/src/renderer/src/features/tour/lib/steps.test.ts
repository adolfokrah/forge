import { describe, expect, it } from 'vitest'
import { moveStep, tourSteps } from './steps'

describe('tourSteps', () => {
  it('shows chat, Artifacts, then Connectors', () => {
    expect(tourSteps('Mac').map((s) => s.id)).toEqual(['chat', 'artifacts', 'connectors'])
  })

  it('names the computer', () => {
    expect(tourSteps('computer')[2].body).toContain('this computer')
  })
})

describe('moveStep', () => {
  it('moves forward and back inside the tour', () => {
    expect(moveStep(0, 1, 3)).toBe(1)
    expect(moveStep(2, 1, 3)).toBe(2)
    expect(moveStep(0, -1, 3)).toBe(0)
  })
})
