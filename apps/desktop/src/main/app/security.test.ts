import { join } from 'path'
import { pathToFileURL } from 'url'
import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ ipcMain: {}, session: {} }))
vi.mock('@electron-toolkit/utils', () => ({ is: { dev: false } }))
const { isAppPage, isLocalOrigin } = await import('./security')

describe('which pages are which', () => {
  it('treats only plain http on this computer as a local dev server', () => {
    expect(isLocalOrigin('http://127.0.0.1:5173/')).toBe(true)
    expect(isLocalOrigin('http://localhost:3000/x')).toBe(true)
    expect(isLocalOrigin('https://localhost:3000/')).toBe(false)
    expect(isLocalOrigin('http://example.com/')).toBe(false)
    expect(isLocalOrigin('not a url')).toBe(false)
  })

  it('treats only the built files as Forge’s own page in production', () => {
    const page = pathToFileURL(join(__dirname, '../renderer/index.html')).href
    expect(isAppPage(`${page}#/settings`)).toBe(true)
    expect(isAppPage('file:///Users/me/Downloads/index.html')).toBe(false)
    expect(isAppPage('http://127.0.0.1:5173/')).toBe(false)
    expect(isAppPage(undefined)).toBe(false)
  })
})
