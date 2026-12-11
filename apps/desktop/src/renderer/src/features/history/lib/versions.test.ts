import { describe, expect, it } from 'vitest'
import type { Version } from '@shared/models'
import { fileStatusLabel, selectedVersionHash } from './versions'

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
