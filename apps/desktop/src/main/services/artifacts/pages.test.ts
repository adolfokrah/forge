import { mkdtemp, mkdir, readFile, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ArtifactFrame, Artifacts } from '@shared/models'

// The board's pages (Site style and Components are Forge's own), moving frames between
// pages, component sheets, syncing components with the site, Tidy up and AI layouts.

vi.mock('../../lib/events', () => ({ emit: () => undefined }))
const a = await import('./artifacts')
const c = await import('./components')
const { stopArtifactsServer } = await import('./server')

let dir: string
const P = 'pages-test'
const frame = (name: string, meta: string): Promise<void> =>
  writeFile(
    join(dir, '.forge/artifacts/frames', `${name}.html`),
    `${meta}\n<!doctype html><html><body><h1>${name}</h1></body></html>`
  )
const component = (name: string, title = name): Promise<void> =>
  writeFile(
    join(dir, '.forge/artifacts/components', `${name}.html`),
    `<!-- component name="${title}" kind="primitive" -->\n<template variant="main"><b>{label}</b></template>`
  )
const pages = (
  list: { id: string; name: string; route?: string; auto?: boolean }[]
): Promise<void> =>
  writeFile(join(dir, '.forge/artifacts/pages.json'), JSON.stringify({ pages: list }))
const board = (frames: Record<string, unknown>): Promise<void> =>
  writeFile(join(dir, '.forge/artifacts/board.json'), JSON.stringify({ frames }))
const savedBoard = async (): Promise<
  Record<string, { page?: string; x: number; y: number; notes: unknown[] }>
> => JSON.parse(await readFile(join(dir, '.forge/artifacts/board.json'), 'utf-8')).frames
const list = (): Promise<Artifacts> => a.listArtifacts(P, dir)
const find = (l: Artifacts, id: string): ArtifactFrame => {
  const f = l.frames.find((x) => x.id === id)
  if (!f) throw new Error(`no frame ${id}`)
  return f
}
const overlaps = (p: ArtifactFrame, q: ArtifactFrame): boolean =>
  p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h

const SITE_STYLE = { id: 'site-style', name: 'Site style' }
const COMPONENTS = { id: 'components', name: 'Components' }

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'forge-pages-'))
  await mkdir(join(dir, '.forge/artifacts/frames'), { recursive: true })
  await mkdir(join(dir, '.forge/artifacts/components'), { recursive: true })
  a.setTurnPage(P, null)
})
afterEach(() => {
  a.unwatchArtifacts()
  return rm(dir, { recursive: true, force: true })
})
afterAll(() => stopArtifactsServer())

describe('Forge’s own pages', () => {
  it('gives a board of only Forge pages a page of the person’s own for sketches', async () => {
    await pages([SITE_STYLE, COMPONENTS])
    await frame('idea', '<!-- frame name="Idea" -->')
    const l = await list()
    expect(l.pages.map((p) => p.id)).toEqual(['site-style', 'components', 'page-1'])
    expect(find(l, 'idea').page).toBe('page-1')
  })

  it('does not leave an empty Page 1 when a sketch names its own page', async () => {
    await frame('hero', '<!-- frame name="Hero" page="Home" -->')
    const l = await list()
    expect(l.pages.map((p) => p.name)).toEqual(['Home'])
    expect(find(l, 'hero').page).toBe(l.pages[0].id)
  })

  it('does not keep the default Page 1 when only Forge’s frames exist', async () => {
    await pages([SITE_STYLE, { id: 'page-1', name: 'Page 1' }])
    await frame('style-guide', '<!-- frame name="Site style" group="Site style" -->')
    const l = await list()
    expect(l.pages.map((p) => p.id)).toEqual(['site-style'])
    expect(find(l, 'style-guide').page).toBe('site-style')
  })

  it('keeps an empty page the person added themselves', async () => {
    await pages([SITE_STYLE])
    await frame('style-guide', '<!-- frame name="Site style" group="Site style" -->')
    const made = await a.changePages(dir, { op: 'add', name: 'Page 1' })
    const l = await list()
    expect(l.pages.map((p) => p.id)).toEqual(['site-style', made.id])
  })

  it('keeps the default page once the person renames it', async () => {
    await pages([SITE_STYLE, { id: 'page-1', name: 'Page 1', auto: true }])
    await a.changePages(dir, { op: 'rename', id: 'page-1', name: 'Ideas' })
    const l = await list()
    expect(l.pages.find((p) => p.id === 'page-1')?.name).toBe('Ideas')
  })

  it('drops a leftover empty Page 1 once another personal page exists', async () => {
    await pages([SITE_STYLE, COMPONENTS, { id: 'page-1', name: 'Page 1' }])
    await frame('hero', '<!-- frame name="Hero" page="Home" -->')
    const l = await list()
    expect(l.pages.map((p) => p.name)).toEqual(['Site style', 'Components', 'Home'])
    expect(find(l, 'hero').page).toBe('home')
  })

  it('never puts a sketch on Site style, even when it names that page', async () => {
    await frame('idea', '<!-- frame name="Idea" page="Site style" -->')
    await frame('note', '<!-- frame name="Note" page="components" -->')
    const l = await list()
    expect(find(l, 'idea').page).toBe('page-1')
    expect(find(l, 'note').page).toBe('page-1')
    // Neither page was made for them.
    expect(l.pages.map((p) => p.id)).toEqual(['page-1'])
  })

  it('keeps sketches off Site style when the board is showing it', async () => {
    await pages([SITE_STYLE, { id: 'page-1', name: 'Ideas' }])
    a.lookingAt(P, { x: 0, y: 0 }, 'site-style')
    await frame('idea', '<!-- frame name="Idea" -->')
    expect(find(await list(), 'idea').page).toBe('page-1')
    expect(await a.boardPageName(P, dir)).toBeNull()
    a.lookingAt(P, { x: 0, y: 0 }, 'page-1')
  })

  it('still sends the style frame to Site style and sheets to Components', async () => {
    await frame('site-style', '<!-- frame name="Site style" group="Site style" -->')
    await component('button', 'Button')
    const l = await list()
    expect(l.pages.map((p) => p.id)).toEqual(['site-style', 'components'])
    expect(find(l, 'site-style').page).toBe('site-style')
    expect(find(l, 'cmp-button').page).toBe('components')
  })

  it('puts a new frame on a personal page, never on Site style', async () => {
    await pages([SITE_STYLE])
    await frame('style-guide', '<!-- frame name="Site style" group="Site style" -->')
    await list()
    const id = await a.newArtifact(dir, 'desktop', { x: 0, y: 0 }, 'site-style')
    const l = await list()
    expect(find(l, id).page).toBe('page-1')
    expect(l.pages.map((p) => p.id)).toEqual(['site-style', 'page-1'])
  })

  it('counts frames saved without a page on the person’s page when deleting pages', async () => {
    await frame('old', '<!-- frame name="Old" -->')
    await board({ old: { x: 0, y: 0, notes: [], build: null } })
    await pages([SITE_STYLE, { id: 'page-1', name: 'Ideas' }, { id: 'later', name: 'Later' }])
    // Deleting Site style takes nothing of the person's with it.
    expect((await a.changePages(dir, { op: 'remove', id: 'site-style' })).removed).toEqual([])
    expect(find(await list(), 'old').page).toBe('page-1')
  })
})

describe('the AI knows the board is pages', () => {
  it('lists the person’s pages with their addresses and frame counts', async () => {
    await pages([
      SITE_STYLE,
      COMPONENTS,
      { id: 'home', name: 'Home', route: '/' },
      { id: 'pricing', name: 'Pricing' }
    ])
    await frame('hero', '<!-- frame name="Hero" page="Home" -->')
    await frame('hero-2', '<!-- frame name="Hero 2" page="Home" -->')
    await list()
    const note = await a.boardPagesNote(dir)
    expect(note).toContain('"Home" (/): 2 frames')
    expect(note).toContain('"Pricing": 0 frames')
    expect(note).toContain('page="…"')
    // Forge's pages are named only as places not to use.
    expect(note).not.toContain('"Site style":')
    expect(note).toContain('never put frames there')
  })

  it('still warns about Forge’s own pages when the person has none yet', async () => {
    await pages([SITE_STYLE])
    const note = await a.boardPagesNote(dir)
    expect(note).not.toContain('The board has pages')
    expect(note).toContain('never put frames there')
  })
})

describe('component sheets', () => {
  it('lays sheets out in their own grid, never on top of each other', async () => {
    for (const n of ['alpha', 'bravo', 'charlie', 'delta', 'echo']) await component(n)
    const l = await list()
    const sheets = l.frames.filter((f) => f.id.startsWith('cmp-'))
    expect(sheets).toHaveLength(5)
    expect(new Set(sheets.map((f) => f.page))).toEqual(new Set(['components']))
    for (const p of sheets) for (const q of sheets) if (p !== q) expect(overlaps(p, q)).toBe(false)
    // Rows of three.
    expect(new Set(sheets.map((f) => f.y)).size).toBe(2)
  })

  it('draws a sheet on the site’s own page colour, its labels in purple', () => {
    const sheet = c.sheetHtml(c.parseComponent('button', '<template variant="a">x</template>')!)
    expect(sheet).toContain('<link rel="stylesheet" href="style.css">')
    expect(sheet).not.toContain('transparent')
    expect(sheet).toContain('color:#9747ff')
    expect(sheet).toContain('page="Components"')
  })
})

describe('moving frames to another page', () => {
  beforeEach(async () => {
    await pages([
      { id: 'page-1', name: 'Ideas' },
      { id: 'empty', name: 'Empty' }
    ])
    await frame('one', '<!-- frame name="One" group="G" -->')
    await frame('two', '<!-- frame name="Two" group="G" -->')
    await list()
  })

  it('puts them at the top left of an empty page, keeping their layout', async () => {
    const before = await list()
    const gap = find(before, 'two').x - find(before, 'one').x
    await a.moveArtifacts(dir, ['one', 'two'], 'empty')
    const l = await list()
    expect([find(l, 'one').page, find(l, 'two').page]).toEqual(['empty', 'empty'])
    expect(Math.min(find(l, 'one').x, find(l, 'two').x)).toBe(0)
    expect(find(l, 'two').x - find(l, 'one').x).toBe(gap)
  })

  it('centres them where they were pasted', async () => {
    await a.moveArtifacts(dir, ['one'], 'empty', { x: 5000, y: 3000 })
    const one = find(await list(), 'one')
    expect(one.x + one.w / 2).toBe(5000)
    expect(one.y + one.h / 2).toBe(3000)
  })

  it('keeps notes and build state with the frame', async () => {
    const note = { id: 'n', kind: 'rule' as const, x: 1, y: 1, text: 'Open 9 to 5' }
    await a.updateArtifact(dir, 'one', { notes: [note] })
    await a.moveArtifacts(dir, ['one'], 'empty')
    expect(find(await list(), 'one').notes).toEqual([note])
  })

  it('leaves the style frame and component sheets where Forge keeps them', async () => {
    await frame('site-style', '<!-- frame name="Site style" group="Site style" -->')
    await component('button')
    await list()
    await a.moveArtifacts(dir, ['site-style', 'cmp-button', 'one'], 'empty')
    const l = await list()
    expect(find(l, 'site-style').page).toBe('site-style')
    expect(find(l, 'cmp-button').page).toBe('components')
    expect(find(l, 'one').page).toBe('empty')
  })

  it('refuses Forge’s pages and pages that are gone', async () => {
    await expect(a.moveArtifacts(dir, ['one'], 'site-style')).rejects.toThrow()
    await expect(a.moveArtifacts(dir, ['one'], 'components')).rejects.toThrow()
    await expect(a.moveArtifacts(dir, ['one'], 'nowhere')).rejects.toThrow('gone')
    expect(find(await list(), 'one').page).toBe('page-1')
  })

  it('ignores frames that aren’t on the board', async () => {
    await a.moveArtifacts(dir, ['ghost'], 'empty')
    expect((await list()).frames.every((f) => f.page === 'page-1')).toBe(true)
  })
})

describe('components synced with the site', () => {
  it('shows the board’s component changes with the board', async () => {
    await component('button', 'Button')
    expect((await list()).componentChanges).toEqual([])
    await component('badge', 'Badge')
    const l = await list()
    expect(l.componentChanges).toEqual([{ name: 'badge', title: 'Badge', change: 'added' }])
    await c.componentsSynced(dir)
    expect((await list()).componentChanges).toEqual([])
  })
})

describe('Tidy up', () => {
  it('only touches the page it tidies', async () => {
    await pages([
      { id: 'page-1', name: 'Ideas' },
      { id: 'other', name: 'Other' }
    ])
    await frame('here', '<!-- frame name="Here" -->')
    await frame('there', '<!-- frame name="There" page="Other" -->')
    await list()
    await a.arrangeArtifacts(dir, { here: { x: 900, y: 900 }, there: { x: 777, y: 777 } })
    const moved = await a.tidyPage(dir, 'page-1')
    expect(Object.keys(moved)).toEqual(['here'])
    const l = await list()
    expect([find(l, 'here').x, find(l, 'here').y]).toEqual([0, 0])
    expect([find(l, 'there').x, find(l, 'there').y]).toEqual([777, 777])
  })

  it('leaves the Components page’s grid alone', async () => {
    await component('button')
    await list()
    await a.arrangeArtifacts(dir, { 'cmp-button': { x: 333, y: 444 } })
    expect(await a.tidyPage(dir, 'components')).toEqual({})
    expect(find(await list(), 'cmp-button').x).toBe(333)
  })

  it('keeps sizes in order in a row: desktop, section, tablet, phone', () => {
    const box = (
      id: string,
      size: ArtifactFrame['size'],
      x: number
    ): Parameters<typeof a.tidyLayout>[0][number] => ({
      id,
      group: 'G',
      size,
      x,
      y: 0,
      w: 100,
      h: 100
    })
    const out = a.tidyLayout([
      box('phone', 'phone', 0),
      box('tablet', 'tablet', 0),
      box('section', 'section', 0),
      box('desk', 'desktop', 0)
    ])
    expect(
      Object.entries(out)
        .sort((p, q) => p[1].x - q[1].x)
        .map(([id]) => id)
    ).toEqual(['desk', 'section', 'tablet', 'phone'])
  })
})

describe('layouts the AI asks for', () => {
  const ask = async (body: string, name = 'layout.json'): Promise<void> => {
    await mkdir(join(dir, '.forge/artifacts/arrange'), { recursive: true })
    await writeFile(join(dir, '.forge/artifacts/arrange', name), body)
  }

  beforeEach(async () => {
    await pages([
      { id: 'page-1', name: 'Ideas' },
      { id: 'pricing', name: 'Pricing' }
    ])
    await frame('one', '<!-- frame name="One" -->')
    await list()
  })

  it('moves a frame to a page named by its id', async () => {
    await ask(JSON.stringify({ frames: { one: { x: 1, y: 2, page: 'pricing' } } }))
    const one = find(await list(), 'one')
    expect([one.x, one.y, one.page]).toEqual([1, 2, 'pricing'])
  })

  it('never moves frames onto Forge’s pages, nor Forge’s frames off them', async () => {
    await frame('site-style', '<!-- frame name="Site style" group="Site style" -->')
    await component('button')
    await list()
    await ask(
      JSON.stringify({
        frames: {
          one: { x: 5, y: 5, page: 'Components' },
          'cmp-button': { x: 9, y: 9, page: 'Ideas' },
          'site-style': { x: 0, y: 0, page: 'Ideas' }
        }
      })
    )
    const l = await list()
    expect([find(l, 'one').page, find(l, 'one').x]).toEqual(['page-1', 5])
    expect([find(l, 'cmp-button').page, find(l, 'cmp-button').x]).toEqual(['components', 9])
    expect(find(l, 'site-style').page).toBe('site-style')
    expect(l.pages.filter((p) => p.name === 'Components')).toHaveLength(1)
  })

  it('drops a request that isn’t JSON, and skips places that aren’t numbers', async () => {
    await ask('not json', 'bad.json')
    await ask(JSON.stringify({ frames: { one: { x: 'left', y: null } } }), 'odd.json')
    const before = find(await list(), 'one')
    const after = find(await list(), 'one')
    expect([after.x, after.y]).toEqual([before.x, before.y])
    for (const f of ['bad.json', 'odd.json'])
      await expect(readFile(join(dir, '.forge/artifacts/arrange', f))).rejects.toThrow()
    expect(Object.keys(await savedBoard())).toEqual(['one'])
  })
})
