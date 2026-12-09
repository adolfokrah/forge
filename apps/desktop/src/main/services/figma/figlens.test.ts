import { describe, expect, it } from 'vitest'
import { access, mkdtemp } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { bundleScreen, listScreens, pickScreens } from './figlens'

describe('Figma screens', () => {
  it('keeps screen-sized frames and skips helpers and divider pages', () => {
    const pages = new Map([
      ['1:1', 'Examples'],
      ['2:2', '---']
    ])
    expect(
      pickScreens(
        [
          { id: 'a', type: 'FRAME', name: 'Home', size: [1440, 3000], page: '1:1' },
          { id: 'b', type: 'INSTANCE', name: '_Component Note', size: [800, 400], page: '1:1' },
          { id: 'c', type: 'FRAME', name: 'Icon', size: [24, 24], page: '1:1' },
          { id: 'd', type: 'FRAME', name: 'Hidden', size: [1440, 900], page: '2:2' },
          { id: 'e', type: 'FRAME', name: ' ', firstText: 'Pricing', size: [390, 844], page: '1:1' }
        ],
        pages
      )
    ).toEqual([
      {
        id: 'a',
        name: 'Home',
        page: 'Examples',
        width: 1440,
        height: 3000,
        kind: 'website',
        hint: null
      },
      {
        id: 'e',
        name: 'Pricing',
        page: 'Examples',
        width: 390,
        height: 844,
        kind: 'phone',
        hint: null
      }
    ])
  })

  it('sorts designs into website pages, phone screens, other artwork and components', () => {
    const [post] = pickScreens(
      [
        {
          id: 'p',
          type: 'FRAME',
          name: 'Frame 258',
          firstText: 'One jar per\ncontribution',
          size: [817, 1440],
          page: '1:1'
        }
      ],
      new Map([['1:1', 'Page 1']])
    )
    expect(post).toMatchObject({ kind: 'other', hint: 'One jar per contribution' })
    expect(
      pickScreens(
        [{ id: 'c', type: 'COMPONENT', name: 'Footer', size: [1440, 395], page: '1:1' }],
        new Map([['1:1', 'Page 1']])
      )[0].kind
    ).toBe('component')
  })

  // A real design: FORGE_FIG_SAMPLE=/path/to/file.fig (e.g. Figma's Simple Design System).
  it.skipIf(!process.env.FORGE_FIG_SAMPLE)(
    'reads a real .fig and bundles a screen for the AI',
    async () => {
      const file = process.env.FORGE_FIG_SAMPLE!
      const { screens } = await listScreens(file)
      const home = screens.find((s) => /home/i.test(s.name)) ?? screens[0]
      expect(home).toBeTruthy()
      const out = join(await mkdtemp(join(tmpdir(), 'forge-fig-')), 'home')
      await bundleScreen(file, home.id, out)
      for (const f of ['context.md', 'design/nodes.json', 'references/screen.png', 'assets.json'])
        await expect(access(join(out, f))).resolves.toBeUndefined()
    },
    300_000
  )
})
