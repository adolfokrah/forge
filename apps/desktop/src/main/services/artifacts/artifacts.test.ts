import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import type { ArtifactFrame } from '@shared/models'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { active } from '../agents/active-runs'
import { snapshotFrames } from './history'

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

  it('places a frame next to its group, near where the board looks, or in a new row', () => {
    const size = { w: 1280, h: 800 }
    const placed = [{ x: 0, y: 0, w: 1280, h: 800, group: 'Hero' }]
    expect(a.place(placed, 'Hero', size)).toEqual({ x: 1400, y: 0 })
    expect(a.place(placed, 'Menu', size)).toEqual({ x: 0, y: 1060 })
    expect(a.place([], 'Hero', size)).toEqual({ x: 0, y: 0 })
    // Near the board's centre, in free space.
    expect(a.place(placed, 'Menu', size, { x: 5000, y: 5000 })).toEqual({ x: 4360, y: 4600 })
  })

  it('drops a frame where asked, or at the nearest free spot', () => {
    const placed = [{ x: 0, y: 0, w: 1280, h: 800 }]
    expect(a.freeSpot(placed, 390, 800, { x: 2000, y: 0 })).toEqual({ x: 2000, y: 0 })
    const moved = a.freeSpot(placed, 390, 800, { x: 100, y: 100 })
    const clear = moved.x >= 1280 || moved.y >= 800 || moved.x + 390 <= 0 || moved.y + 800 <= 0
    expect(clear).toBe(true)
  })

  it('lists frames, places new ones once and forgets deleted ones', async () => {
    await frame('hero-a', '<!-- frame name="A" size="desktop" group="Hero" -->')
    await frame('hero-b', '<!-- frame name="B" size="desktop" group="Hero" -->')
    await frame('menu-phone', '<!-- frame name="Menu" size="phone" group="Menu" -->')
    const first = await a.listArtifacts('p1', dir)
    expect(first.base).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/[0-9a-f]{32}\/p1$/)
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
    // No site style yet; once style.css is written, the board knows (and serves it).
    expect(again.style).toBe(false)
    await writeFile(join(dir, '.forge/artifacts/frames/style.css'), ':root{--ink:#111}')
    const styled = await a.listArtifacts('p1', dir)
    expect(styled.style).toBe(true)
    expect(styled.styleVersion).toBeGreaterThan(0)
    expect(await (await fetch(`${styled.base}/style.css`)).text()).toContain('--ink')
    // Without the secret first part of the address, nothing is served.
    const open = styled.base.replace(/\/[0-9a-f]{32}\//, '/')
    expect((await fetch(`${open}/style.css`)).status).toBe(404)
    expect(styled.frames.map((f) => f.id).sort()).toEqual(['hero-a', 'menu-phone'])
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

  it('asks for a Motion video or mobile app screens instead of the site when chosen', async () => {
    await frame('hero', '<!-- frame name="Hero" group="Hero" -->')
    const { frames } = await a.listArtifacts('p1', dir)
    const read = async (as: 'video' | 'app'): Promise<string> =>
      readFile(join(dir, await a.writeBrief(dir, ['hero'], '', frames, true, as)), 'utf-8')
    const video = await read('video')
    expect(video).toContain('Make a short video from this.')
    expect(video).toContain('.forge/motion/')
    expect(video).toContain('`[video:<video-folder>]`')
    expect(video).not.toContain('[preview:')
    expect(video).toContain('frames/style.css')
    const app = await read('app')
    expect(app).toContain('Expo mobile app')
    expect(app).toContain('`[app]`')
    expect(app).not.toContain('[preview:')
  })
})

describe('delete and undo', () => {
  it('brings a deleted frame back with its place and notes', async () => {
    await frame('hero', '<!-- frame name="Hero" -->')
    await a.listArtifacts('p1', dir)
    await a.updateArtifact(dir, 'hero', {
      x: 321,
      notes: [{ id: 'n', kind: 'comment', x: 1, y: 2, text: 'keep' }]
    })
    await a.deleteArtifact(dir, 'hero')
    expect((await a.listArtifacts('p1', dir)).frames).toEqual([])
    await a.restoreArtifact(dir, 'hero')
    const back = (await a.listArtifacts('p1', dir)).frames[0]
    expect(back).toMatchObject({ id: 'hero', x: 321 })
    expect(back.notes[0].text).toBe('keep')
  })
})

describe('real heights', () => {
  it('move whatever sits below a frame that grew, and save one change at a time', async () => {
    await frame('top', '<!-- frame name="Top" group="A" -->')
    await frame('below', '<!-- frame name="Below" group="B" -->')
    await frame('side', '<!-- frame name="Side" group="A" -->')
    await a.listArtifacts('p1', dir)
    await a.updateArtifact(dir, 'top', { x: 0, y: 0 })
    await a.updateArtifact(dir, 'side', { x: 1400, y: 0 })
    await a.updateArtifact(dir, 'below', { x: 0, y: 1060 })
    const first = Object.fromEntries(
      (await a.listArtifacts('p1', dir)).frames.map((f) => [f.id, f])
    )
    // Several saves at once all land.
    await Promise.all([
      a.updateArtifact(dir, 'top', { h: 1500 }),
      a.updateArtifact(dir, 'side', { x: 5000 })
    ])
    const after = Object.fromEntries(
      (await a.listArtifacts('p1', dir)).frames.map((f) => [f.id, f])
    )
    expect(after.top.h).toBe(1500)
    expect(after.below.y).toBe(first.below.y + 700)
    expect(after.side).toMatchObject({ x: 5000, y: first.side.y })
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

describe('frame versions and images', () => {
  it('keeps each new content of a frame and puts an old one back', async () => {
    await frame('hero', '<!-- frame name="Hero" -->', '<h1>One</h1>')
    await a.listArtifacts('p1', dir)
    await a.listArtifacts('p1', dir) // same content: no new version
    await new Promise((r) => setTimeout(r, 5))
    await frame('hero', '<!-- frame name="Hero" -->', '<h1>Two</h1>')
    await a.listArtifacts('p1', dir)
    const { versions, current } = await a.frameVersions(dir, 'hero')
    expect(versions).toHaveLength(2)
    expect(current).toBe(versions[0].at)
    await a.restoreVersion(dir, 'hero', versions[1].at)
    expect(await readFile(join(dir, '.forge/artifacts/frames/hero.html'), 'utf-8')).toContain('One')
    await expect(a.restoreVersion(dir, 'hero', 123)).rejects.toThrow('gone')
    // Stepping back to a version makes no new one; it just becomes the one shown.
    await a.listArtifacts('p1', dir)
    const after = await a.frameVersions(dir, 'hero')
    expect(after.versions).toHaveLength(2)
    expect(after.current).toBe(versions[1].at)
  })

  it('makes one version for a whole AI reply, however many steps it took', async () => {
    await frame('hero', '<!-- frame name="Hero" -->', '<h1>One</h1>')
    await a.listArtifacts('p1', dir)
    active.set('c1', { projectId: 'p1', done: Promise.resolve(), cancel: () => undefined })
    try {
      for (const step of ['Two', 'Three', 'Four']) {
        await new Promise((r) => setTimeout(r, 5))
        await frame('hero', '<!-- frame name="Hero" -->', `<h1>${step}</h1>`)
        await a.listArtifacts('p1', dir)
      }
      expect((await a.frameVersions(dir, 'hero')).versions).toHaveLength(1)
    } finally {
      active.delete('c1')
    }
    await snapshotFrames(dir)
    const { versions } = await a.frameVersions(dir, 'hero')
    expect(versions).toHaveLength(2)
  })

  it('lists the site’s images and serves them, and nothing else, to frames', async () => {
    await mkdir(join(dir, 'public/img'), { recursive: true })
    await writeFile(join(dir, 'public/img/hero.jpg'), 'jpg')
    await writeFile(join(dir, 'public/notes.txt'), 'no')
    await writeFile(join(dir, 'secret.png'), 'no')
    await mkdir(join(dir, '.forge/artifacts/frames/assets'), { recursive: true })
    await writeFile(join(dir, '.forge/artifacts/frames/assets/shot.png'), 'png')
    const list = await a.listAssets(dir)
    expect(list.map((x) => x.url).sort()).toEqual(['__site/img/hero.jpg', 'assets/shot.png'])
    const { base } = await a.listArtifacts('p1', dir)
    expect(await (await fetch(`${base}/__site/img/hero.jpg`)).text()).toBe('jpg')
    expect(await (await fetch(`${base}/assets/shot.png`)).text()).toBe('png')
    for (const bad of [
      '__site/notes.txt',
      '__site/../secret.png',
      '__site/..%2Fsecret.png',
      'assets/../hero.html'
    ])
      expect((await fetch(`${base}/${bad}`)).status).toBe(404)
  })
})

describe('the site style', () => {
  it('reads style.css variables and changes one without touching the rest', async () => {
    const css =
      ':root {\n  --brand: #f04438; /* tags */\n  --font: "Geist", sans-serif;\n  --s1: 4px; --s2: 8px;\n}\n.btn { color: var(--brand); }\n'
    await writeFile(join(dir, '.forge/artifacts/frames/style.css'), css)
    const vars = await a.styleVars(dir)
    expect(vars.map((v) => [v.name, v.kind])).toEqual([
      ['--brand', 'colour'],
      ['--font', 'font'],
      ['--s1', 'size'],
      ['--s2', 'size']
    ])
    expect(vars[0].note).toBe('tags')
    await a.setStyleVar(dir, '--brand', '#ff7a00')
    await a.setStyleVar(dir, '--s2', '10px')
    const next = await readFile(join(dir, '.forge/artifacts/frames/style.css'), 'utf-8')
    expect(next).toContain('--brand: #ff7a00; /* tags */')
    expect(next).toContain('--s1: 4px; --s2: 10px;')
    expect(next).toContain('.btn { color: var(--brand); }')
    await expect(a.setStyleVar(dir, '--brand', 'red; } body { x')).rejects.toThrow()
    await expect(a.setStyleVar(dir, '--nope', '1px')).rejects.toThrow('isn’t in')
    // A Google font picked for a font variable gets its import, once.
    await a.setStyleVar(dir, '--font', '"Fraunces", Georgia, serif')
    await a.setStyleVar(dir, '--font', '"Fraunces", Georgia, serif')
    const withFont = await readFile(join(dir, '.forge/artifacts/frames/style.css'), 'utf-8')
    expect(withFont.match(/family=Fraunces/g)).toHaveLength(1)
    expect(withFont).toContain('--font: "Fraunces", Georgia, serif;')
  })
})

describe('style changes for the real site', () => {
  it('counts changes since the site was matched, and carries them in a brief', async () => {
    const file = join(dir, '.forge/artifacts/frames/style.css')
    await writeFile(file, ':root {\n  --brand: #f04438;\n  --r-btn: 8px;\n}\n')
    expect(await a.styleChanges(dir)).toEqual([]) // first sight: the site's look as it is
    await a.setStyleVar(dir, '--brand', '#ff7a00')
    await a.setStyleVar(dir, '--r-btn', '999px')
    expect(await a.styleChanges(dir)).toEqual([
      { name: '--brand', before: '#f04438', after: '#ff7a00' },
      { name: '--r-btn', before: '8px', after: '999px' }
    ])
    await frame('hero', '<!-- frame name="Hero" -->')
    const { frames, styleChanges } = await a.listArtifacts('p1', dir)
    expect(styleChanges).toHaveLength(2)
    const withStyle = await readFile(
      join(dir, await a.writeBrief(dir, ['hero'], 'Build it', frames, true)),
      'utf-8'
    )
    expect(withStyle).toContain('across the whole site')
    expect(withStyle).toContain('`--brand`: `#f04438` → `#ff7a00`')
    const without = await readFile(
      join(dir, await a.writeBrief(dir, ['hero'], 'Build it', frames)),
      'utf-8'
    )
    expect(without).not.toContain('across the whole site')
    expect(without).toContain('keep the site’s current look')
    expect(without).toContain('use the site’s `#f04438`, not the board’s `#ff7a00`')
    await a.styleApplied(dir)
    expect(await a.styleChanges(dir)).toEqual([])
  })
})

describe('board pages', () => {
  it('starts an empty board with no pages, then makes one for the first sketch', async () => {
    let list = await a.listArtifacts('p1', dir)
    expect(list.pages).toEqual([])
    await frame('hero', '<!-- frame name="Hero" -->')
    list = await a.listArtifacts('p1', dir)
    expect(list.pages.map((p) => [p.id, p.name])).toEqual([['page-1', 'Page 1']])
  })

  it('goes back to no pages when the last sketch is deleted', async () => {
    await frame('hero', '<!-- frame name="Hero" -->')
    let list = await a.listArtifacts('p1', dir)
    expect(list.pages.map((p) => p.id)).toEqual(['page-1'])
    await a.deleteArtifact(dir, 'hero')
    list = await a.listArtifacts('p1', dir)
    expect(list.frames).toEqual([])
    expect(list.pages).toEqual([])
  })

  it('places frames on pages and changes pages', async () => {
    await frame('hero', '<!-- frame name="Hero" -->')
    let list = await a.listArtifacts('p1', dir)
    expect(list.pages.map((p) => [p.id, p.count])).toEqual([['page-1', 1]])
    expect(list.frames[0].page).toBe('page-1')

    // A frame naming a page goes there (made if new).
    await frame('cart', '<!-- frame name="Cart" page="Checkout" -->')
    list = await a.listArtifacts('p1', dir)
    const checkout = list.pages.find((p) => p.name === 'Checkout')!
    expect(list.frames.find((f) => f.id === 'cart')!.page).toBe(checkout.id)

    // Frames without one go to the page the board shows.
    a.lookingAt('p1', { x: 0, y: 0 }, checkout.id)
    await frame('pay', '<!-- frame name="Pay" -->')
    list = await a.listArtifacts('p1', dir)
    expect(list.frames.find((f) => f.id === 'pay')!.page).toBe(checkout.id)
    expect(await a.boardPageName('p1', dir)).toBe('Checkout')

    // The style sheet gets its own page, first.
    await frame('site-style', '<!-- frame name="Site style" group="Site style" -->')
    list = await a.listArtifacts('p1', dir)
    expect(list.pages[0].id).toBe('site-style')
    expect(list.frames.find((f) => f.id === 'site-style')!.page).toBe('site-style')

    // Rename, address, reorder, then delete a page with its frames.
    const added = await a.changePages(dir, { op: 'add', name: 'About' })
    await a.changePages(dir, { op: 'rename', id: added.id!, name: 'About us' })
    await a.changePages(dir, { op: 'route', id: added.id!, route: '/about' })
    await a.changePages(dir, { op: 'icon', id: added.id!, icon: 'info' })
    await expect(
      a.changePages(dir, { op: 'route', id: added.id!, route: 'about' })
    ).rejects.toThrow()
    await a.changePages(dir, { op: 'order', ids: [added.id!, 'page-1'] })
    list = await a.listArtifacts('p1', dir)
    expect(list.pages.map((p) => p.name)).toEqual(['About us', 'Page 1', 'Site style', 'Checkout'])
    expect(list.pages[0].route).toBe('/about')
    expect(list.pages[0].icon).toBe('info')
    const gone = await a.changePages(dir, { op: 'remove', id: checkout.id })
    expect(gone.removed!.sort()).toEqual(['cart', 'pay'])
    list = await a.listArtifacts('p1', dir)
    expect(list.frames.map((f) => f.id).sort()).toEqual(['hero', 'site-style'])
    // A message from the Preview at /about puts its sketches on the page with that address.
    expect((await a.pageForRoute(dir, '/About/'))?.name).toBe('About us')
    a.setTurnPage('p1', added.id!)
    await frame('team', '<!-- frame name="Team" -->')
    list = await a.listArtifacts('p1', dir)
    expect(list.frames.find((f) => f.id === 'team')!.page).toBe(added.id)
    a.setTurnPage('p1', null)
    a.lookingAt('p1', { x: 0, y: 0 }, 'page-1')
  })
})

describe('Forge pages and moving frames', () => {
  it('keeps old frames on the person’s page when Components is added in front', async () => {
    // A board from before pages: entries with no page.
    await frame('hero', '<!-- frame name="Hero" -->')
    await frame('about', '<!-- frame name="About" -->')
    await writeFile(
      join(dir, '.forge/artifacts/board.json'),
      JSON.stringify({
        frames: {
          hero: { x: 0, y: 0, notes: [], build: null },
          about: {
            x: 1400,
            y: 0,
            notes: [{ id: 'n1', kind: 'comment', x: 1, y: 2, text: 'Hi' }],
            build: null
          }
        }
      })
    )
    await writeFile(
      join(dir, '.forge/artifacts/pages.json'),
      JSON.stringify({
        pages: [
          { id: 'site-style', name: 'Site style' },
          { id: 'components', name: 'Components' },
          { id: 'page-1', name: 'Ideas' }
        ]
      })
    )
    let list = await a.listArtifacts('p2', dir)
    expect(list.frames.map((f) => f.page)).toEqual(['page-1', 'page-1'])
    const saved = JSON.parse(await readFile(join(dir, '.forge/artifacts/board.json'), 'utf-8'))
    expect(saved.frames.hero.page).toBe('page-1')

    // A sketch asking for Components, or made while the board shows it, goes to the person's page.
    a.lookingAt('p2', { x: 0, y: 0 }, 'components')
    await frame('list', '<!-- frame name="All components" page="Components" -->')
    await frame('more', '<!-- frame name="More" -->')
    list = await a.listArtifacts('p2', dir)
    expect(list.frames.find((f) => f.id === 'list')!.page).toBe('page-1')
    expect(list.frames.find((f) => f.id === 'more')!.page).toBe('page-1')
    expect(await a.boardPageName('p2', dir)).toBeNull()

    // Moving two frames keeps their notes and how they sit, in free space on the new page.
    const other = await a.changePages(dir, { op: 'add', name: 'Other' })
    await frame('there', '<!-- frame name="There" page="Other" -->')
    await a.listArtifacts('p2', dir)
    await a.moveArtifacts(dir, ['hero', 'about'], other.id!)
    list = await a.listArtifacts('p2', dir)
    const hero = list.frames.find((f) => f.id === 'hero')!
    const about = list.frames.find((f) => f.id === 'about')!
    const there = list.frames.find((f) => f.id === 'there')!
    expect([hero.page, about.page]).toEqual([other.id, other.id])
    expect(about.x - hero.x).toBe(1400)
    expect(about.y).toBe(hero.y)
    expect(about.notes[0].text).toBe('Hi')
    expect(hero.y >= there.y + there.h || hero.x >= there.x + there.w).toBe(true)
    await expect(a.moveArtifacts(dir, ['hero'], 'components')).rejects.toThrow()
    a.lookingAt('p2', { x: 0, y: 0 }, 'page-1')
  })

  it('tidies a page into a row per group, big frames first', () => {
    const f = (
      id: string,
      group: string,
      size: 'desktop' | 'phone' | 'tablet',
      x: number,
      y: number
    ): Parameters<typeof a.tidyLayout>[0][number] => ({
      id,
      group,
      size,
      x,
      y,
      w: size === 'phone' ? 390 : size === 'tablet' ? 768 : 1280,
      h: 800
    })
    const layout = a.tidyLayout([
      f('b-phone', 'B', 'phone', 0, 5000),
      f('a1', 'A', 'desktop', 3000, 0),
      f('b', 'B', 'desktop', 900, 4000),
      f('a-phone', 'A', 'phone', 0, 100)
    ])
    expect(layout).toEqual({
      a1: { x: 0, y: 0 },
      'a-phone': { x: 1400, y: 0 },
      b: { x: 0, y: 1060 },
      'b-phone': { x: 1400, y: 1060 }
    })
  })

  it('tidies with Undo, and applies layouts the AI asks for', async () => {
    await frame('one', '<!-- frame name="One" group="G" -->')
    await frame('two', '<!-- frame name="Two" group="G" -->')
    await a.listArtifacts('p3', dir)
    await a.arrangeArtifacts(dir, { one: { x: 5000, y: 5000 }, two: { x: -800, y: 90 } })
    const before = await a.tidyPage(dir, 'page-1')
    let list = await a.listArtifacts('p3', dir)
    const pos = (id: string): ArtifactFrame => list.frames.find((x) => x.id === id)!
    expect([pos('two').x, pos('two').y, pos('one').x]).toEqual([0, 0, 1400])
    await a.arrangeArtifacts(dir, before)
    list = await a.listArtifacts('p3', dir)
    expect([pos('one').x, pos('one').y]).toEqual([5000, 5000])

    // The AI's layout file: places, and a move to a new page; then it's gone.
    await mkdir(join(dir, '.forge/artifacts/arrange'), { recursive: true })
    await writeFile(
      join(dir, '.forge/artifacts/arrange/layout.json'),
      JSON.stringify({ frames: { one: { x: 10, y: 20, page: 'Later' }, nope: { x: 1, y: 1 } } })
    )
    list = await a.listArtifacts('p3', dir)
    const later = list.pages.find((p) => p.name === 'Later')!
    expect([pos('one').x, pos('one').y, pos('one').page]).toEqual([10, 20, later.id])
    await expect(readFile(join(dir, '.forge/artifacts/arrange/layout.json'))).rejects.toThrow()
    a.lookingAt('p3', { x: 0, y: 0 }, 'page-1')
  })

  it('lays component sheets out in rows of three', () => {
    const box = { w: 1280, h: 400 }
    const placed: { x: number; y: number; w: number; h: number }[] = []
    for (let i = 0; i < 4; i++) placed.push({ ...a.sheetSpot(placed, box), ...box })
    expect(placed.map((p) => [p.x, p.y])).toEqual([
      [0, 0],
      [1400, 0],
      [2800, 0],
      [0, 520]
    ])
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
    const C = '<script src="components.js"></script>'
    expect(withHelper('<body>x</body>')).toMatch(
      /^<script src="components.js"><\/script><body>x<script>[\s\S]*<\/script><\/body>$/
    )
    expect(withHelper('x')).toMatch(/^<script src="components.js"><\/script>x<script>/)
    // Components load in <head>, and never before the doctype.
    expect(withHelper('<!doctype html><html><head><title>t</title></head><body></body>')).toContain(
      `<head>${C}<title>`
    )
    expect(withHelper('<!doctype html><p>x</p>')).toMatch(/^<!doctype html><script src/)
  })
})
