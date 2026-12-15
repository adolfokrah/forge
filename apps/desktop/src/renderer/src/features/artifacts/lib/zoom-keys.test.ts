import { describe, expect, it } from 'vitest'
import { zoomKey, zoomKeyLabels } from './zoom-keys'

const press = (
  key: string,
  mods: Partial<Record<'meta' | 'ctrl' | 'shift' | 'alt', boolean>> = {},
  code?: string
): Parameters<typeof zoomKey>[0] => ({
  key,
  code,
  metaKey: !!mods.meta,
  ctrlKey: !!mods.ctrl,
  shiftKey: !!mods.shift,
  altKey: !!mods.alt
})

describe('zoomKey', () => {
  it('reads ⌘ on a Mac', () => {
    expect(zoomKey(press('=', { meta: true }), true)).toBe('in')
    expect(zoomKey(press('+', { meta: true, shift: true }), true)).toBe('in')
    expect(zoomKey(press('-', { meta: true }), true)).toBe('out')
    expect(zoomKey(press('0', { meta: true }), true)).toBe('reset')
    expect(zoomKey(press('=', { ctrl: true }), true)).toBeNull()
  })
  it('reads Ctrl elsewhere', () => {
    expect(zoomKey(press('=', { ctrl: true }), false)).toBe('in')
    expect(zoomKey(press('0', { ctrl: true }), false)).toBe('reset')
    expect(zoomKey(press('=', { meta: true }), false)).toBeNull()
  })
  it('fits with Shift+1, whatever the layout prints', () => {
    expect(zoomKey(press('!', { shift: true }), true)).toBe('fit')
    expect(zoomKey(press('§', { shift: true }, 'Digit1'), false)).toBe('fit')
    expect(zoomKey(press('1'), true)).toBeNull()
  })
  it('zooms with Z, out with Shift+Z', () => {
    expect(zoomKey(press('z', {}, 'KeyZ'), true)).toBe('in')
    expect(zoomKey(press('Z', { shift: true }, 'KeyZ'), false)).toBe('out')
    expect(zoomKey(press('z', { meta: true }, 'KeyZ'), true)).toBeNull()
  })
  it('leaves other keys alone', () => {
    expect(zoomKey(press('k', { meta: true }), true)).toBeNull()
    expect(zoomKey(press('=', { meta: true, alt: true }), true)).toBeNull()
  })
})

describe('zoomKeyLabels', () => {
  it('names the keys for this computer', () => {
    expect(zoomKeyLabels(true).in).toBe('⌘+')
    expect(zoomKeyLabels(false).reset).toBe('Ctrl+0')
  })
})
