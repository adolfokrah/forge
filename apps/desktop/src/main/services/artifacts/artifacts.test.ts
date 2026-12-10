import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../lib/events', () => ({ emit: () => undefined }))
const a = await import('./artifacts')
const { stopArtifactsServer } = await import('./server')
const { withHelper } = await import('./frame-helper')

let dir: string
const frame = (name: string, meta: string, body = '<h1>Hi</h1>'): Promise<void> =>
  writeFile(
    join(dir, '.forge/artifacts/frames', `${name}.html`),
    `${meta}\n<!doctype html><html><body>${body}</body></html>`
  )

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'forge-art-'))
  await mkdir(join(dir, '.forge/artifacts/frames'), { recursive: true })
})
afterEach(() => {
  a.unwatchArtifacts()
  return rm(dir, { recursive: true, force: true })
})
afterAll(() => stopArtifactsServer())

describe('Artifacts frames', () => {
  it('reads what the AI says about a frame in its first line', () => {
    expect(
      a.frameMeta(
        '<!-- frame name="Hero · Warm" size="phone" group="Homepage hero" height="1200" -->'
      )
    ).toEqual({
      name: 'Hero · Warm',
      size: 'phone',
      group: 'Homepage hero',
      height: 1200
    })
    expect(a.frameMeta('<h1>no note</h1>')).toEqual({})
    expect(a.frameMeta('<!-- frame size="huge" -->').size).toBeUndefined()
  })

  it('places a frame next to its group, or in a new row', () => {
    const placed = [{ x: 0, y: 0, w: 1280, h: 800, group: 'Hero' }]
    expect(a.place(placed, 'Hero')).toEqual({ x: 1400, y: 0 })
    expect(a.place(placed, 'Menu')).toEqual({ x: 0, y: 1060 })
    expect(a.place([], 'Hero')).toEqual({ x: 0, y: 0 })
  })

  it('lists frames, places new ones once and forgets deleted ones', async () => {
    await frame('hero-a', '<!-- frame name="A" size="desktop" group="Hero" -->')
    await frame('hero-b', '<!-- frame name="B" size="desktop" group="Hero" -->')
    await frame('menu-phone', '<!-- frame name="Menu" size="phone" group="Menu" -->')
    const first = await a.listArtifacts('p1', dir)
    expect(first.base).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/p1$/)
    const byId = Object.fromEntries(first.frames.map((f) => [f.id, f]))
    expect(byId['menu-phone']).toMatchObject({ name: 'Menu', size: 'phone', w: 390 })
    expect(byId['hero-b'].y).toBe(byId['hero-a'].y)
    expect(byId['menu-phone'].y).toBeGreaterThan(byId['hero-a'].y)
    // Moved frames stay put; a deleted file leaves the board.
    await a.updateArtifact(dir, 'hero-a', { x: 500, y: -200 })
    await rm(join(dir, '.forge/artifacts/frames/hero-b.html'))
    const again = await a.listArtifacts('p1', dir)
    expect(again.frames.map((f) => f.id).sort()).toEqual(['hero-a', 'menu-phone'])
    expect(again.frames.find((f) => f.id === 'hero-a')).toMatchObject({ x: 500, y: -200 })
    // .forge stays out of git.
    expect(await readFile(join(dir, '.gitignore'), 'utf-8')).toContain('.forge/')
  })

  it('duplicates a frame with its notes, and makes empty frames', async () => {
    await frame('hero', '<!-- frame name="Hero" group="Hero" -->')
    await a.listArtifacts('p1', dir)
    await a.updateArtifact(dir, 'hero', {
      notes: [{ id: 'n1', kind: 'animation', x: 10, y: 20, text: 'Fade in' }]
    })
    const copy = await a.duplicateArtifact(dir, 'hero')
    expect(copy).toBe('hero-copy')
    const empty = await a.newArtifact(dir, 'phone')
    const list = (await a.listArtifacts('p1', dir)).frames
    expect(list.find((f) => f.id === 'hero-copy')).toMatchObject({ name: 'Hero copy' })
    expect(list.find((f) => f.id === 'hero-copy')!.notes[0].text).toBe('Fade in')
    expect(list.find((f) => f.id === empty)).toMatchObject({
      size: 'phone',
      name: 'New phone page'
    })
  })

  it('writes a brief with the ask, the frames, linked frames and every note', async () => {
    await frame('hero', '<!-- frame name="Hero" group="Hero" -->')
    await frame('hero-phone', '<!-- frame name="Hero phone" size="phone" group="Hero" -->')
    await a.listArtifacts('p1', dir)
    await a.updateArtifact(dir, 'hero', {
      notes: [{ id: 'n1', kind: 'rule', x: 60, y: 500, text: 'Orders only 7am–2pm' }]
    })
    const { frames } = await a.listArtifacts('p1', dir)
    const path = await a.writeBrief(dir, ['hero'], 'Replace the Home hero', frames)
    const md = await readFile(join(dir, path), 'utf-8')
    expect(md).toContain('Replace the Home hero')
    expect(md).toContain('.forge/artifacts/frames/hero.html')
    expect(md).toContain('Goes with it')
    expect(md).toContain('Hero phone')
    expect(md).toContain('**Rule** at (60, 500): Orders only 7am–2pm')
  })
})

describe('what a brief includes', () => {
  it('sends the phone version along, but not other options or the current site', async () => {
    await frame('a', '<!-- frame name="Hero · A" group="Hero" -->')
    await frame('b', '<!-- frame name="Hero · B" group="Hero" -->')
    await frame('now', '<!-- frame name="Hero · Current" group="Hero" -->')
    await frame('a-phone', '<!-- frame name="Hero · A phone" size="phone" group="Hero" -->')
    const { frames } = await a.listArtifacts('p1', dir)
    const md = await readFile(join(dir, await a.writeBrief(dir, ['a'], 'Build A', frames)), 'utf-8')
    expect(md).toContain('Hero · A phone')
    expect(md).not.toContain('Hero · B')
    expect(md).not.toContain('Hero · Current')
  })
})

describe('serving frames to the board', () => {
  it('serves frame pages with the helper, and nothing outside the frames folder', async () => {
    await frame('hero', '<!-- frame name="Hero" -->', '<h1>Hello</h1>')
    await writeFile(join(dir, 'secret.txt'), 'nope')
    await symlink(join(dir, 'secret.txt'), join(dir, '.forge/artifacts/frames/link.html'))
    const { base } = await a.listArtifacts('p1', dir)
    const page = await (await fetch(`${base}/hero.html`)).text()
    expect(page).toContain('<h1>Hello</h1>')
    expect(page).toContain("forge: 'artifacts'")
    for (const bad of ['../../secret.txt', '..%2F..%2Fsecret.txt', 'link.html', 'hero.txt'])
      expect((await fetch(`${base}/${bad}`)).status).toBe(404)
    expect((await fetch(base.replace('/p1', '/other') + '/hero.html')).status).toBe(404)
  })

  it('adds the helper before </body>, or at the end', () => {
    expect(withHelper('<body>x</body>')).toMatch(/^<body>x<script>[\s\S]*<\/script><\/body>$/)
    expect(withHelper('x')).toMatch(/^x<script>/)
  })
})
