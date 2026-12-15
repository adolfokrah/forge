import { mkdtempSync, mkdirSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { faviconIn } from './favicon'

const folder = (): string => mkdtempSync(join(tmpdir(), 'forge-favicon-'))

describe('faviconIn', () => {
  it('finds the site icon in public/ and reads it as a data URL', async () => {
    const dir = folder()
    mkdirSync(join(dir, 'public'))
    writeFileSync(join(dir, 'public/favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>')
    const url = await faviconIn(dir)
    expect(url).toMatch(/^data:image\/svg\+xml;base64,/)
    expect(Buffer.from(url!.split(',')[1], 'base64').toString()).toContain('<svg')
  })

  it('prefers public/ over an icon at the root', async () => {
    const dir = folder()
    mkdirSync(join(dir, 'public'))
    writeFileSync(join(dir, 'favicon.ico'), 'root')
    writeFileSync(join(dir, 'public/favicon.png'), 'public')
    expect(await faviconIn(dir)).toMatch(/^data:image\/png;/)
  })

  it('has none for a folder without one, an empty file or a huge one', async () => {
    const dir = folder()
    expect(await faviconIn(dir)).toBeNull()
    writeFileSync(join(dir, 'favicon.png'), '')
    expect(await faviconIn(dir)).toBeNull()
    writeFileSync(join(dir, 'favicon.png'), Buffer.alloc(300 * 1024))
    expect(await faviconIn(dir)).toBeNull()
  })
})
