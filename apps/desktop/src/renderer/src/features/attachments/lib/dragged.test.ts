import { describe, expect, it } from 'vitest'
import { carriesFiles, draggedKinds } from './dragged'

describe('carriesFiles', () => {
  it('is true only for file drags', () => {
    expect(carriesFiles(['Files'])).toBe(true)
    expect(carriesFiles(['text/plain'])).toBe(false)
  })
})

describe('draggedKinds', () => {
  it('turns dragged files into up to three tiles', () => {
    const items = [
      { kind: 'file', type: 'image/png' },
      { kind: 'string', type: 'text/plain' },
      { kind: 'file', type: 'application/pdf' },
      { kind: 'file', type: '' },
      { kind: 'file', type: 'image/jpeg' }
    ]
    expect(draggedKinds(items)).toEqual(['image', 'file', 'figma'])
  })
})
