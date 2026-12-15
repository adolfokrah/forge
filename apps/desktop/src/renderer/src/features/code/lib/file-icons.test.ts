import { describe, expect, it } from 'vitest'
import { materialIconId, type IconManifest } from './file-icons'

const m: IconManifest = {
  file: 'file',
  folder: 'folder',
  folderExpanded: 'folder-open',
  fileNames: { 'package.json': 'nodejs', '.gitignore': 'git' },
  fileExtensions: { tsx: 'react_ts', ts: 'typescript', 'd.ts': 'typescript-def' },
  languageIds: { javascript: 'javascript', json: 'json' },
  folderNames: { src: 'folder-src' },
  folderNamesExpanded: { src: 'folder-src-open' },
  light: { fileExtensions: { ts: 'typescript-light' } }
}

describe('materialIconId', () => {
  it('picks by name, then the longest extension, then the language', () => {
    expect(materialIconId(m, 'Package.json', 'file')).toBe('nodejs')
    expect(materialIconId(m, 'vite-env.d.ts', 'file')).toBe('typescript-def')
    expect(materialIconId(m, 'App.tsx', 'file')).toBe('react_ts')
    expect(materialIconId(m, 'tsconfig.json', 'file')).toBe('json')
    expect(materialIconId(m, 'main.js', 'file')).toBe('javascript')
    expect(materialIconId(m, 'LICENSE', 'file')).toBe('file')
  })
  it('picks folders open or closed', () => {
    expect(materialIconId(m, 'src', 'dir')).toBe('folder-src')
    expect(materialIconId(m, 'src', 'dir', { open: true })).toBe('folder-src-open')
    expect(materialIconId(m, 'cashiar', 'dir', { open: true })).toBe('folder-open')
  })
  it('uses the light theme’s own icon when there is one', () => {
    expect(materialIconId(m, 'links.ts', 'file', { light: true })).toBe('typescript-light')
    expect(materialIconId(m, 'App.tsx', 'file', { light: true })).toBe('react_ts')
  })
})
