import { describe, expect, it } from 'vitest'
import { lookOf } from './themes'

describe('lookOf', () => {
  it('draws Forge dark and light without a palette', () => {
    expect(lookOf('dark', false)).toEqual({ mode: 'dark', palette: null })
    expect(lookOf('light', true)).toEqual({ mode: 'light', palette: null })
  })

  it('follows the system for "system", with Forge colours', () => {
    expect(lookOf('system', true)).toEqual({ mode: 'dark', palette: null })
    expect(lookOf('system', false)).toEqual({ mode: 'light', palette: null })
  })

  it('draws each palette on its own mode', () => {
    expect(lookOf('graphite-dark', false)).toEqual({ mode: 'dark', palette: 'graphite' })
    expect(lookOf('graphite-light', true)).toEqual({ mode: 'light', palette: 'graphite' })
    expect(lookOf('ember', false)).toEqual({ mode: 'dark', palette: 'ember' })
    expect(lookOf('moss', true)).toEqual({ mode: 'light', palette: 'moss' })
  })

  it('falls back to dark for a theme it does not know (an old setting)', () => {
    expect(lookOf('retro' as never, false)).toEqual({ mode: 'dark', palette: null })
  })
})
