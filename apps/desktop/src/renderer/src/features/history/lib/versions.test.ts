import { describe, expect, it } from 'vitest'
import type { Version } from '@shared/models'
import { fileStatusLabel, selectedVersionHash, versionDate } from './versions'

const v = (hash: string): Version => ({ hash }) as Version

describe('selectedVersionHash', () => {
  it('keeps the picked version while it exists', () => {
    expect(selectedVersionHash([v('a'), v('b')], 'b')).toBe('b')
  })
  it('falls back to the newest', () => {
    expect(selectedVersionHash([v('a'), v('b')], 'gone')).toBe('a')
    expect(selectedVersionHash([v('a')], null)).toBe('a')
  })
  it('is null with no versions', () => {
    expect(selectedVersionHash(null, 'a')).toBeNull()
    expect(selectedVersionHash([], null)).toBeNull()
  })
})

describe('fileStatusLabel', () => {
  it('names each status', () => {
    expect(fileStatusLabel('added')).toBe('Added')
    expect(fileStatusLabel('removed')).toBe('Removed')
    expect(fileStatusLabel('changed')).toBe('Changed')
  })
})

describe('versionDate', () => {
  const now = new Date(2026, 11, 15, 16, 0)
  it('says today and yesterday in words', () => {
    expect(versionDate(new Date(2026, 11, 15, 10, 42).toISOString(), now)).toMatch(/^Today, /)
    expect(versionDate(new Date(2026, 11, 14, 9, 5).toISOString(), now)).toMatch(/^Yesterday, /)
  })
  it('gives the date for older ones', () => {
    const s = versionDate(new Date(2026, 11, 2, 14, 2).toISOString(), now)
    expect(s).toMatch(/Dec/)
    expect(s).not.toMatch(/2026/)
    expect(versionDate(new Date(2025, 0, 2).toISOString(), now)).toMatch(/2025/)
  })
})
