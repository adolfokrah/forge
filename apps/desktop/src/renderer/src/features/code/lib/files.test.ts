import { describe, expect, it } from 'vitest'
import { fileIcon, treeIndent } from './files'

describe('fileIcon', () => {
  it('picks an icon by extension', () => {
    expect(fileIcon('App.tsx')).toBe('file-code')
    expect(fileIcon('package.json')).toBe('json')
    expect(fileIcon('logo.png')).toBe('file-media')
    expect(fileIcon('README')).toBe('file')
  })
})

describe('treeIndent', () => {
  it('steps 12px a level from 8px, like the design', () => {
    expect([0, 1, 2].map(treeIndent)).toEqual([8, 20, 32])
  })
})
