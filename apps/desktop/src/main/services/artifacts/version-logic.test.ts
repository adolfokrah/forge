import { describe, expect, it } from 'vitest'
import { currentVersion, isNewVersion } from './version-logic'

describe('isNewVersion', () => {
  it('keeps content not saved before', () => {
    expect(isNewVersion(['<a>', '<b>'], '<c>')).toBe(true)
  })

  it('skips content that is already a version (stepping back to it)', () => {
    expect(isNewVersion(['<a>', '<b>'], '<a>')).toBe(false)
  })
})

describe('currentVersion', () => {
  const saved = [
    { at: 1, html: '<a>' },
    { at: 2, html: '<b>' },
    { at: 3, html: '<a>' }
  ]

  it('finds the version the frame shows, latest time first', () => {
    expect(currentVersion(saved, '<b>')).toBe(2)
    expect(currentVersion(saved, '<a>')).toBe(3)
  })

  it('is null for content that is no saved version', () => {
    expect(currentVersion(saved, '<z>')).toBeNull()
  })
})
