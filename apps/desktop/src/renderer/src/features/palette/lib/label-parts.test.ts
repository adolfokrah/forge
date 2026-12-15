import { describe, expect, it } from 'vitest'
import { labelParts } from './label-parts'

describe('labelParts', () => {
  it('splits off the area and marks a matched run', () => {
    expect(labelParts('Preferences: Toggle Theme', { kind: 'run', at: 20, length: 3 })).toEqual({
      area: [{ text: 'Preferences:', marked: false }],
      action: [
        { text: 'Toggle ', marked: false },
        { text: 'The', marked: true },
        { text: 'me', marked: false }
      ]
    })
  })
  it('marks loose letters, in the area too', () => {
    expect(labelParts('View: Code', { kind: 'letters', indices: [0, 6] })).toEqual({
      area: [
        { text: 'V', marked: true },
        { text: 'iew:', marked: false }
      ],
      action: [
        { text: 'C', marked: true },
        { text: 'ode', marked: false }
      ]
    })
  })
  it('keeps a label with no area whole', () => {
    expect(labelParts('Sample Shop', { kind: 'plain' })).toEqual({
      area: [],
      action: [{ text: 'Sample Shop', marked: false }]
    })
  })
})
