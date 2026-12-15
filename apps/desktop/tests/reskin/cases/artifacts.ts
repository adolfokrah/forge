import { expect, type Page } from '@playwright/test'
import { mkdir, writeFile } from 'fs/promises'
import { join } from 'path'
import { openSample, SAMPLE } from '../../e2e/launch'
import type { Case } from '../cases'

// The Artifacts board, seeded like the design: a page "Artifacts UI" with four frames in
// the group "Forge app · Split panels", one built, one with a note and an older version.

const NAMES = [
  ['split-browser', 'Split · Chat + Browser'],
  ['split-first-open', 'Split · First open'],
  ['split-connectors', 'Split · Connectors'],
  ['split-history', 'Split · History tab']
]

const page = (name: string, shade: string): string =>
  `<!-- frame name="${name}" size="desktop" group="Forge app · Split panels" -->\n<!doctype html><html><body style="margin:0;height:800px;background:${shade};color:#ddd;font:32px system-ui;display:grid;grid-template-columns:216px 424px 1fr"><div style="background:#0f0f0f"></div><div style="padding:40px">${name}</div><div style="background:#0f0f0f;border-left:1px solid #222"></div></body></html>\n`

/** The sample project's folder, as the app has it. */
async function sampleRoot(win: Page): Promise<string> {
  const res = (await win.evaluate(() => window.forge.projects.list())) as {
    success: boolean
    data?: { name: string; path: string }[]
  }
  const p = res.data?.find((x) => x.name === SAMPLE)
  if (!p) throw new Error('The sample project is missing')
  return p.path
}

async function seed(win: Page): Promise<void> {
  const root = join(await sampleRoot(win), '.forge/artifacts')
  await mkdir(join(root, 'frames'), { recursive: true })
  await mkdir(join(root, 'history', NAMES[0][0]), { recursive: true })
  for (const [i, at] of [Date.now() - 46 * 60_000, Date.now() - 38 * 60_000].entries())
    await writeFile(
      join(root, 'history', NAMES[0][0], `${at}.html`),
      page(`${NAMES[0][1]} v${i + 1}`, '#0a0a0a')
    )
  await writeFile(
    join(root, 'pages.json'),
    JSON.stringify({
      pages: [
        { id: 'ideas', name: 'All pages ideas' },
        { id: 'page-1', name: 'Artifacts UI' }
      ]
    })
  )
  const frames = Object.fromEntries(
    NAMES.map(([id], i) => [
      id,
      {
        x: (i % 2) * 1400,
        y: Math.floor(i / 2) * 1300,
        page: 'page-1',
        notes:
          i === 0
            ? [
                {
                  id: 'n1',
                  kind: 'animation',
                  x: 1150,
                  y: 60,
                  text: 'Fade the chat in from the left when the window opens'
                }
              ]
            : [],
        build: i === 0 ? { state: 'built', at: new Date().toISOString() } : null
      }
    ])
  )
  await writeFile(join(root, 'board.json'), JSON.stringify({ frames }))
  // The frames last, so the board finds their places and pages already there.
  for (const [id, name] of NAMES)
    await writeFile(join(root, 'frames', `${id}.html`), page(name, '#030202'))
}

/** The sample project's Artifacts tab, with the first frame selected. */
async function toBoard(win: Page): Promise<void> {
  await openSample(win)
  await seed(win)
  await win.getByRole('tab', { name: /^Artifacts/ }).click()
  await win.getByTestId('page-picker').click()
  await win.getByRole('option', { name: /Artifacts UI/ }).click()
  const head = win.locator(`[data-frame-id="${NAMES[0][0]}"] [data-testid="frame-head"]`)
  await expect(head).toBeVisible({ timeout: 15_000 })
  await head.click()
}

/** The artifacts screens (see the reskin plan). */
export const ARTIFACTS: Case[] = [
  {
    name: 'artifacts-tab',
    frame: 'split-artifacts-tab',
    reach: async (win) => {
      await toBoard(win)
      await win.getByTestId('page-picker').click()
    }
  },
  {
    name: 'artifacts-notes',
    frame: 'split-artifacts-notes',
    reach: async (win) => {
      await toBoard(win)
      await win
        .getByTestId('version-step')
        .getByTitle(/see every version/)
        .click()
      await win.getByTestId('note-pin').first().click()
    }
  }
]
