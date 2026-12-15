import { describe, expect, it } from 'vitest'
import { fileCount, fileType } from './file-type'

describe('fileType', () => {
  it('reads the extension', () => {
    expect(fileType('photos/hero.JPG')).toBe('image/jpeg')
    expect(fileType('price-list.csv')).toBe('text/csv')
    expect(fileType('README')).toBe('File')
    expect(fileType('x.weird')).toBe('File')
  })
})

describe('fileCount', () => {
  it('counts files, with + when there are more', () => {
    expect(fileCount(1, false)).toBe('1 file')
    expect(fileCount(8, false)).toBe('8 files')
    expect(fileCount(50, true)).toBe('50+ files')
  })
})
