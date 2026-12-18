import { describe, expect, it } from 'vitest'
import { SHORTCUTS, groupShortcuts, keysFor } from './shortcuts'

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

  it('groups them by where they work, in order, leaving out empty groups', () => {
    const groups = groupShortcuts(SHORTCUTS)
    expect(groups.map((g) => g.group)).toEqual([
      'Everywhere',
      'Chat',
      'Project tabs',
      'Design board'
    ])
    expect(groups.reduce((n, g) => n + g.items.length, 0)).toBe(SHORTCUTS.length)
    expect(groupShortcuts([{ group: 'Chat' as const }]).map((g) => g.group)).toEqual(['Chat'])
  })
})
