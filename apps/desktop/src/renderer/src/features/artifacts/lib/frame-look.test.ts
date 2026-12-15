import { describe, expect, it } from 'vitest'
import type { ArtifactFrame } from '@shared/models'
import { frameKind, frameOutline } from './frame-look'

const f = (id: string, extra: Partial<ArtifactFrame> = {}): ArtifactFrame => ({
  id,
  name: id,
  size: 'desktop',
  group: '',
  x: 0,
  y: 0,
  w: 1280,
  h: 800,
  notes: [],
  build: null,
  version: 1,
  page: 'page-1',
  ...extra
})

describe('frameKind', () => {
  it('tells component sheets, the Site style frame, phones and pages apart', () => {
    expect(frameKind(f('cmp-button'))).toBe('component')
    expect(frameKind(f('site-style'))).toBe('style')
    expect(frameKind(f('a', { size: 'phone' }))).toBe('phone')
    expect(frameKind(f('a'))).toBe('page')
  })
})

describe('frameOutline', () => {
  it('keeps lines the same width on screen at any zoom', () => {
    expect(frameOutline('page', true, 2).outline).toBe('3px solid var(--paper)')
    expect(frameOutline('page', false, 0.5).outline).toBe('0.5px solid var(--line)')
  })
  it('draws component sheets dashed', () => {
    expect(frameOutline('component', false, 1).outline).toContain('dashed var(--component)')
  })

  it('draws phones like pages: square, a thin line, no device edge', () => {
    expect(frameOutline('phone', false, 1)).toEqual(frameOutline('page', false, 1))
    expect(frameOutline('phone', true, 1)).toEqual(frameOutline('page', true, 1))
    expect(frameOutline('phone', true, 1).borderRadius).toBeUndefined()
  })
})
