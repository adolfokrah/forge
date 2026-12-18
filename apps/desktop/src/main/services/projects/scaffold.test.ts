import { mkdtemp, readFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join, resolve } from 'path'
import { describe, expect, it, vi } from 'vitest'

const home = await mkdtemp(join(tmpdir(), 'forge-scaffold-'))
vi.mock('./paths', () => ({
  projectsDir: () => join(home, 'projects'),
  templatesDir: () => resolve(__dirname, '../../../../templates')
}))
const { scaffoldProject } = await import('./scaffold')

describe('a new desktop app', () => {
  it('starts from the Electron starter, named, and opens in its own window', async () => {
    const dir = await scaffoldProject('Shop "Till"', { PATH: '' }, 'electron')
    const read = (p: string): Promise<string> => readFile(join(dir, p), 'utf-8')
    expect(JSON.parse(await read('package.json')).name).toBe('shop-till')
    expect(await read('electron-builder.yml')).toContain('productName: "Shop Till"')
    expect(await read('electron-builder.yml')).toContain('appId: com.forge.shoptill')
    expect(await read('src/main/index.ts')).toContain('title: "Shop Till"')
    expect(await read('src/renderer/index.html')).toContain('<title>Shop Till</title>')
    expect(JSON.parse(await read('.forge/start.json')).start).toBe(
      'npx electron-vite dev -w --remoteDebuggingPort $PORT'
    )
    expect(await read('.gitignore')).toContain('release')
  })
})

describe('a new plain website', () => {
  it('starts from the Astro starter, named after the project', async () => {
    const dir = await scaffoldProject('Rosa’s Bakery', { PATH: '' }, 'astro')
    const read = (p: string): Promise<string> => readFile(join(dir, p), 'utf-8')
    expect(JSON.parse(await read('package.json')).scripts.dev).toBe('astro dev')
    expect(await read('src/layouts/Layout.astro')).toContain(`title = "Rosa’s Bakery"`)
    expect(JSON.parse(await read('.forge/stack.json')).stack).toBe('astro')
    expect(await read('.gitignore')).toContain('.astro')
  })
})
