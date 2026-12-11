import { describe, expect, it } from 'vitest'
import { BADGE, fileIcon } from './files'

describe('fileIcon', () => {
  it('picks an icon by extension', () => {
    expect(fileIcon('App.tsx')).toEqual({ icon: 'file-code', cls: 'fi-tsx' })
    expect(fileIcon('package.json')).toEqual({ icon: 'json', cls: 'fi-json' })
    expect(fileIcon('a.css').cls).toBe('fi-css')
    expect(fileIcon('index.html').cls).toBe('fi-html')
    expect(fileIcon('logo.png').icon).toBe('file-media')
    expect(fileIcon('README')).toEqual({ icon: 'file', cls: '' })
  })
})

describe('BADGE', () => {
  it('has a letter for each change', () => {
    expect([BADGE.added.letter, BADGE.modified.letter, BADGE.deleted.letter]).toEqual([
      'A',
      'M',
      'D'
    ])
  })
})
