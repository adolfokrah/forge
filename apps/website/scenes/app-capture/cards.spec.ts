import { _electron as electron, test, expect, type ElectronApplication } from '@playwright/test'
import { mkdtempSync, readFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import { toHome, openSample } from '../e2e/launch'
import { openChat, reply, said, step, edit } from '../reskin/cases/chat-driver'

// Screens of the real app, with the Strada shop's data stood in, for the website's feature
// cards (see ../README.md). Copy this folder to apps/desktop/tests/capture to run it.
const OUT = process.env.CARDS_OUT!
const S = process.env.STRADA!
const jpg = (n: string): string =>
  `data:image/jpeg;base64,${readFileSync(join(S, n)).toString('base64')}`

/** Like e2e's launch, drawn at 2x so the pictures are sharp. */
async function launch(): Promise<{
  app: ElectronApplication
  win: Awaited<ReturnType<ElectronApplication['firstWindow']>>
}> {
  const home = mkdtempSync(join(tmpdir(), 'forge-cards-'))
  const app = await electron.launch({
    args: [process.env.FORGE_E2E_APP!, '--force-device-scale-factor=2'],
    env: { ...process.env, FORGE_E2E: '1', FORGE_E2E_HOME: home }
  })
  return { app, win: await app.firstWindow() }
}

async function offscreen(app: ElectronApplication): Promise<void> {
  await app.evaluate(({ BrowserWindow }) => {
    const w = BrowserWindow.getAllWindows()[0]
    w.setOpacity(0)
    w.setPosition(-6000, -6000)
    w.setSize(1440, 1000)
  })
}

async function answer(app: ElectronApplication, answers: Record<string, unknown>): Promise<void> {
  await app.evaluate(({ ipcMain }, a) => {
    for (const [ch, data] of Object.entries(a)) {
      ipcMain.removeHandler(ch)
      ipcMain.handle(ch, () => ({ success: true, data }))
    }
  }, answers)
}

const STATUS = {
  site: {
    name: 'strada',
    url: 'https://strada.forge-app.site',
    publishedAt: new Date(Date.now() - 2 * 3600_000).toISOString()
  },
  suggested: 'strada',
  githubConnected: true,
  hasChanges: true
}

test('describe', async () => {
  const { app, win } = await launch()
  await offscreen(app)
  await answer(app, { 'preview:shot': jpg('strada-sale.jpg') })
  await openChat(win, app, [
    said('Add a summer sale banner above the shoes, with this photo', [
      { kind: 'file', name: 'summer-run.jpg', preview: jpg('run-sunset.jpg') }
    ]),
    reply([
      { kind: 'text', text: 'I’ll add a summer sale banner above the shoes.' },
      {
        kind: 'todos',
        items: [
          { text: 'Add the sale banner', status: 'completed' },
          { text: 'Mark sale prices on the shoes', status: 'completed' },
          { text: 'Check it on a phone', status: 'completed' }
        ]
      },
      {
        kind: 'steps',
        steps: [
          edit('src/routes/index.tsx', 42, 3),
          edit('src/components/SaleBanner.tsx', 38, 0),
          step('Checked it on a phone')
        ]
      },
      {
        kind: 'text',
        text: 'Your shop now opens with a **summer sale banner**: 25% off the Strada 02, with a button to the sale. Sale prices show on each shoe.\n\n[preview:/]'
      }
    ])
  ])
  await win.getByTestId('chat-input').fill('Make the banner a little calmer')
  await win.waitForTimeout(2500)
  await win.screenshot({ path: `${OUT}/describe-window.png` })
  await app.close()
})

test('figma', async () => {
  const { app, win } = await launch()
  await offscreen(app)
  const shots: Record<string, string> = {
    a: jpg('strada-home.jpg'),
    b: jpg('strada-product.jpg'),
    c: jpg('strada-phone.jpg'),
    d: jpg('strada-sale.jpg')
  }
  await app.evaluate(({ ipcMain }, shots) => {
    const set = (ch: string, fn: (...a: unknown[]) => unknown): void => {
      ipcMain.removeHandler(ch)
      ipcMain.handle(ch, (_e, ...a) => ({ success: true, data: fn(...a) }))
    }
    set('figma:choose', () => '/tmp/Strada.fig')
    set('figma:screens', () => ({
      name: 'Strada',
      screens: [
        {
          id: 'a',
          name: 'Home',
          page: 'Website',
          width: 1440,
          height: 900,
          kind: 'website',
          hint: 'Run further.'
        },
        {
          id: 'b',
          name: 'Product',
          page: 'Website',
          width: 1440,
          height: 900,
          kind: 'website',
          hint: 'Strada 02'
        },
        {
          id: 'd',
          name: 'Sale',
          page: 'Website',
          width: 1440,
          height: 900,
          kind: 'website',
          hint: 'Summer sale'
        },
        {
          id: 'c',
          name: 'Home – phone',
          page: 'App',
          width: 390,
          height: 844,
          kind: 'phone',
          hint: 'Run further.'
        }
      ]
    }))
    set('figma:thumbnail', (_p, id) => shots[id as string])
  }, shots)
  await toHome(win)
  await openSample(win)
  await win.getByTitle('Attach').click()
  await win.getByRole('menuitem', { name: /Figma design/ }).click()
  await win.getByRole('menuitem', { name: 'Choose .fig file…' }).click()
  const picker = win.getByRole('dialog')
  await expect(picker.getByTestId('figma-screen').first().locator('img')).toBeVisible()
  await picker.getByTestId('figma-screen').filter({ hasText: 'Home' }).first().click()
  await picker.getByTestId('figma-screen').filter({ hasText: 'Product' }).first().click()
  await win.waitForTimeout(800)
  await picker.screenshot({ path: `${OUT}/figma-picker.png` })
  await win.screenshot({ path: `${OUT}/figma-window.png` })
  await app.close()
})

test('publish', async () => {
  const { app, win } = await launch()
  await offscreen(app)
  await answer(app, { 'hosting:status': STATUS })
  await openSample(win)
  await win
    .getByRole('button', { name: /^Publish|^Update/ })
    .first()
    .click()
  await win.waitForTimeout(1200)
  await win.screenshot({ path: `${OUT}/publish-window.png` })
  await app.close()
})

const day = (i: number): string => new Date(Date.UTC(2026, 11, 9 + i)).toISOString().slice(0, 10)
const people = [310, 360, 340, 430, 520, 480, 610]
const ANALYTICS = {
  days: 7,
  series: people.map((_, i) => ({ date: day(i), requests: 1400, errors: 0, cpuMs: 1 })),
  visits: {
    live: [{ key: 'now', visits: 14, visitors: 14 }],
    daily: people.map((v, i) => ({ key: day(i), visits: Math.round(v * 2.1), visitors: v })),
    countries: [
      { key: 'DE', visits: 1620 },
      { key: 'NL', visits: 940 },
      { key: 'GB', visits: 710 },
      { key: 'US', visits: 520 }
    ],
    pages: [
      { key: '/', visits: 3920 },
      { key: '/shop/strada-air', visits: 1810 },
      { key: '/sale', visits: 960 },
      { key: '/stories', visits: 410 }
    ],
    referrers: [
      { key: 'instagram.com', visits: 1340 },
      { key: 'google.com', visits: 1120 },
      { key: '', visits: 620 },
      { key: 'strava.com', visits: 240 }
    ],
    devices: [
      { key: 'mobile', visits: 64 },
      { key: 'desktop', visits: 33 },
      { key: 'tablet', visits: 3 }
    ],
    cities: [
      { key: 'Berlin', country: 'DE', lat: 0, lon: 0, visits: 900 },
      { key: 'Amsterdam', country: 'NL', lat: 0, lon: 0, visits: 610 },
      { key: 'London', country: 'GB', lat: 0, lon: 0, visits: 520 },
      { key: 'Munich', country: 'DE', lat: 0, lon: 0, visits: 400 }
    ]
  }
}

test('visitors', async () => {
  const { app, win } = await launch()
  await offscreen(app)
  await answer(app, {
    'hosting:status': STATUS,
    'hosting:analytics': ANALYTICS,
    'hosting:domains': { ready: true, plan: 'pro', max: 3, domains: [] }
  })
  await openSample(win)
  await win.getByRole('button', { name: 'New tab' }).click()
  await win.getByRole('menuitem', { name: 'Analytics' }).click()
  await expect(win.getByText('Where visitors come from')).toBeVisible()
  await win.waitForTimeout(1500)
  await win.screenshot({ path: `${OUT}/visitors-window.png` })
  await app.close()
})
