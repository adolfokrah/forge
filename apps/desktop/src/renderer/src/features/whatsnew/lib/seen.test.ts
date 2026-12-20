import { describe, expect, it } from 'vitest'
import type { Release } from './releases'
import { shouldShowWhatsNew } from './seen'

const releases: Release[] = [{ version: '1.2.0', slides: [] }]

describe('shouldShowWhatsNew', () => {
  it('shows the notes the first time an updated app opens', () => {
    expect(shouldShowWhatsNew('1.2.0', '1.1.0', true, releases)).toBe(true)
    expect(shouldShowWhatsNew('1.2.0', null, true, releases)).toBe(true)
  })

  it('shows them only once', () => {
    expect(shouldShowWhatsNew('1.2.0', '1.2.0', true, releases)).toBe(false)
  })

  it('shows nothing for a version without notes', () => {
    expect(shouldShowWhatsNew('1.3.0', '1.2.0', true, releases)).toBe(false)
  })

  it('leaves a first install to the welcome tour', () => {
    expect(shouldShowWhatsNew('1.2.0', null, false, releases)).toBe(false)
  })
})
