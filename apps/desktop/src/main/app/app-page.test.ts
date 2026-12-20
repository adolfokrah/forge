import { describe, expect, it } from 'vitest'
import { pathToFileURL } from 'url'
import { isAppFile } from './app-page'

const app = '/Applications/Forge.app/Contents/Resources/app.asar/out/renderer/index.html'
const url = pathToFileURL(app).href

describe('isAppFile', () => {
  it("accepts Forge's own page, with a route or query", () => {
    expect(isAppFile(url, app)).toBe(true)
    expect(isAppFile(`${url}#/projects/1`, app)).toBe(true)
    expect(isAppFile(`${url}?x=1`, app)).toBe(true)
  })

  it('refuses any other local file, and other schemes', () => {
    expect(isAppFile('file:///Users/me/Downloads/evil.html', app)).toBe(false)
    expect(isAppFile(pathToFileURL(`${app}.html`).href, app)).toBe(false)
    expect(isAppFile('file://attacker/share/index.html', app)).toBe(false)
    expect(isAppFile('http://127.0.0.1:5173/', app)).toBe(false)
    expect(isAppFile('not a url', app)).toBe(false)
  })
})
