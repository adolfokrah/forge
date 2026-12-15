import { describe, expect, it } from 'vitest'
import { SHORTCUTS, keysFor } from './shortcuts'

describe('shortcuts', () => {
  it('names the main key for each computer', () => {
    expect(keysFor([['mod', 'K']], true)).toEqual([['⌘', 'K']])
    expect(keysFor([['mod', 'K']], false)).toEqual([['Ctrl', 'K']])
    expect(keysFor([['⇧', '↵']], false)).toEqual([['⇧', '↵']])
  })

  it('lists each shortcut once', () => {
    const labels = SHORTCUTS.map((s) => s.label)
    expect(new Set(labels).size).toBe(labels.length)
  })
})
