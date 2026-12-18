import { describe, expect, it } from 'vitest'
import { TAB_SHORTCUTS, tabForKeys, type KeyPress } from './tab-shortcuts'

const press = (key: string, o: Partial<KeyPress> = {}): KeyPress => ({
  key,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  ...o
})

describe('tabForKeys', () => {
  it('opens tabs with ⇧⌘ on a Mac and Ctrl+Shift elsewhere', () => {
    expect(tabForKeys(press('B', { metaKey: true, shiftKey: true }), true)).toBe('browser')
    expect(tabForKeys(press('b', { ctrlKey: true, shiftKey: true }), false)).toBe('browser')
    expect(tabForKeys(press('e', { metaKey: true, shiftKey: true }), true)).toBe('code')
  })

  it('opens a terminal with ⌘J, without Shift', () => {
    expect(tabForKeys(press('j', { metaKey: true }), true)).toBe('terminal')
    expect(tabForKeys(press('j', { metaKey: true, shiftKey: true }), true)).toBeNull()
  })

  it('leaves other keys alone: ⌘B (the sidebar), plain letters, Ctrl on a Mac', () => {
    expect(tabForKeys(press('b', { metaKey: true }), true)).toBeNull()
    expect(tabForKeys(press('b', { shiftKey: true }), true)).toBeNull()
    expect(tabForKeys(press('b', { ctrlKey: true, shiftKey: true }), true)).toBeNull()
  })

  it('gives every tab its own keys', () => {
    const all = Object.values(TAB_SHORTCUTS).map((k) => k.join('+'))
    expect(new Set(all).size).toBe(all.length)
  })
})
