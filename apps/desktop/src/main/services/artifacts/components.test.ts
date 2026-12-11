import { mkdtemp, mkdir, readFile, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../lib/events', () => ({ emit: () => undefined }))
const c = await import('./components')
const a = await import('./artifacts')

const BUTTON = `<!-- component name="Button" kind="primitive" source="src/components/ui/button.tsx" defaults="label=Buy now" -->
<style>.c-btn{padding:8px 14px}</style>
<template variant="primary"><a class="c-btn primary" href="{href}">{label}</a></template>
<template variant="ghost"><a class="c-btn ghost" href="{href}">{label}</a></template>`

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'forge-cmp-'))
  await mkdir(join(dir, '.forge/artifacts/frames'), { recursive: true })
  await mkdir(join(dir, '.forge/artifacts/components'), { recursive: true })
})
afterEach(() => {
  a.unwatchArtifacts()
  return rm(dir, { recursive: true, force: true })
})

describe('components', () => {
  it('reads a component file: variants, properties, defaults, CSS', () => {
    const b = c.parseComponent('button', BUTTON)!
    expect(b.title).toBe('Button')
    expect(b.kind).toBe('primitive')
    expect(b.source).toBe('src/components/ui/button.tsx')
    expect(b.order).toEqual(['primary', 'ghost'])
    expect(b.props.sort()).toEqual(['href', 'label'])
    expect(b.defaults).toEqual({ label: 'Buy now' })
    expect(b.css).toBe('.c-btn{padding:8px 14px}')
    expect(c.parseComponent('Bad Name', BUTTON)).toBeNull()
    expect(c.parseComponent('empty', '<div>no templates</div>')).toBeNull()
  })

  it('gives frames a script that defines the components', () => {
    const js = c.componentsScript([c.parseComponent('button', BUTTON)!])
    expect(() => new Function(js)).not.toThrow()
    expect(js).toContain('"button"')
    // A template can't close the script early.
    const evil = c.parseComponent('x', '<template></script><script>alert(1)</template>')!
    expect(c.componentsScript([evil])).not.toContain('</script>')
  })

  it('keeps a sheet per component on the Components page, and finds where each is used', async () => {
    await writeFile(join(dir, '.forge/artifacts/components/button.html'), BUTTON)
    await writeFile(
      join(dir, '.forge/artifacts/frames/hero.html'),
      '<!-- frame name="Hero" -->\n<body><c-button label="Shop"></c-button><c-button variant="ghost"></c-button></body>'
    )
    const list = await a.listArtifacts('p1', dir)
    const sheet = list.frames.find((f) => f.id === 'cmp-button')!
    expect(sheet.page).toBe('components')
    expect(list.pages.map((p) => p.id)).toContain('components')
    expect(list.components).toEqual([
      expect.objectContaining({ name: 'button', variants: ['primary', 'ghost'], usedIn: ['hero'] })
    ])
    const html = await readFile(join(dir, '.forge/artifacts/frames/cmp-button.html'), 'utf-8')
    expect(html).toContain('<c-button variant="ghost"')

    // Deleting the sheet deletes the component; Undo brings both back.
    await a.deleteArtifact(dir, 'cmp-button')
    expect((await a.listArtifacts('p1', dir)).components).toEqual([])
    await a.restoreArtifact(dir, 'cmp-button')
    expect((await a.listArtifacts('p1', dir)).components).toHaveLength(1)
  })

  it('changes and detaches instances in a frame file', async () => {
    const file = join(dir, '.forge/artifacts/frames/hero.html')
    await writeFile(
      file,
      '<body><c-button label="One"></c-button><p>x</p><c-button label="Two" variant="ghost"></c-button></body>'
    )
    await c.setInstanceAttr(dir, 'hero', 'button', 1, 'label', 'Buy "now"')
    await c.setInstanceAttr(dir, 'hero', 'button', 1, 'variant', null)
    expect(await readFile(file, 'utf-8')).toBe(
      '<body><c-button label="One"></c-button><p>x</p><c-button label="Buy &quot;now&quot;"></c-button></body>'
    )
    await c.detachInstance(dir, 'hero', 'button', 0, '<a class="c-btn">One</a>')
    expect(await readFile(file, 'utf-8')).toBe(
      '<body><a class="c-btn">One</a><p>x</p><c-button label="Buy &quot;now&quot;"></c-button></body>'
    )
    await expect(c.setInstanceAttr(dir, 'hero', 'button', 5, 'label', 'x')).rejects.toThrow()
    await expect(c.setInstanceAttr(dir, 'hero', 'button', 0, 'on"click', 'x')).rejects.toThrow()
  })
})

describe('component changes for the site', () => {
  it('counts components added, changed or removed since the board and site last matched', async () => {
    const file = (n: string): string => join(dir, '.forge/artifacts/components', `${n}.html`)
    await writeFile(file('button'), BUTTON)
    // The first look takes them as the site's.
    expect(await c.componentChanges(dir)).toEqual([])
    await writeFile(file('button'), BUTTON.replace('8px 14px', '10px 18px'))
    await writeFile(
      file('badge'),
      '<!-- component name="Badge" --><template variant="a">{label}</template>'
    )
    const changes = await c.componentChanges(dir)
    expect(changes.map((x) => [x.name, x.change]).sort()).toEqual([
      ['badge', 'added'],
      ['button', 'changed']
    ])
    expect(changes.find((x) => x.name === 'button')!.source).toBe('src/components/ui/button.tsx')
    // Synced (pulled or applied): nothing left; then a removal counts.
    await c.componentsSynced(dir)
    expect(await c.componentChanges(dir)).toEqual([])
    await rm(file('badge'))
    expect((await c.componentChanges(dir)).map((x) => [x.name, x.change])).toEqual([
      ['badge', 'removed']
    ])
  })
})
