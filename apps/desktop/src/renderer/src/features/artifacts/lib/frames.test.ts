import { describe, expect, it } from 'vitest'
import type { ArtifactFrame } from '@shared/models'
import { companions, isStyleFrame } from './frames'

const frame = (over: Partial<ArtifactFrame>): ArtifactFrame => ({
  id: 'f1',
  name: 'Home',
  size: 'desktop',
  group: 'Home',
  x: 0,
  y: 0,
  w: 1280,
  h: 800,
  notes: [],
  build: null,
  version: 1,
  page: 'page-1',
  ...over
})

describe('companions', () => {
  it('takes frames in the same group at another size', () => {
    const desk = frame({ id: 'a' })
    const phone = frame({ id: 'b', size: 'phone' })
    expect(companions([desk], [desk, phone])).toEqual([phone])
  })

  it('leaves out other options of the same size, other groups and "· Current"', () => {
    const desk = frame({ id: 'a' })
    const option = frame({ id: 'b' })
    const other = frame({ id: 'c', size: 'phone', group: 'Pricing' })
    const current = frame({ id: 'd', size: 'phone', name: 'Home · Current' })
    expect(companions([desk], [desk, option, other, current])).toEqual([])
  })
})

describe('isStyleFrame', () => {
  it('knows the Site style frame by group, name or id', () => {
    expect(isStyleFrame(frame({ group: 'Site style' }))).toBe(true)
    expect(isStyleFrame(frame({ name: 'Site style' }))).toBe(true)
    expect(isStyleFrame(frame({ id: 'style-guide' }))).toBe(true)
    expect(isStyleFrame(frame({ id: 'site-style' }))).toBe(true)
    expect(isStyleFrame(frame({}))).toBe(false)
  })
})
