import { expect, type ElectronApplication } from '@playwright/test'
import { mkdir, writeFile } from 'fs/promises'
import { join } from 'path'
import { openSample, sampleDir, sidebarRow, SAMPLE } from '../../e2e/launch'
import type { Case } from '../cases'

// GitHub and Forge hosting need the network and an account, so these cases stand in for
// their answers in the main process (each launch is a fresh app).

/** Answers these IPC channels with fixed data instead of asking GitHub or Forge Cloud. */
const answer = (app: ElectronApplication, answers: Record<string, unknown>): Promise<void> =>
  app.evaluate(({ ipcMain }, a) => {
    for (const [channel, data] of Object.entries(a)) {
      ipcMain.removeHandler(channel)
      ipcMain.handle(channel, () => ({ success: true, data }))
    }
  }, answers)

const ACCOUNT = { login: 'adolfokrah', name: null, avatarUrl: '' }
const CONNECTED = {
  connected: true,
  fullName: 'adolfokrah/forge-website',
  url: 'https://github.com/adolfokrah/forge-website',
  branch: 'main',
  ahead: 0,
  behind: 0,
  autoBackup: false,
  mode: 'direct',
  modeChosen: true,
  requiresReview: false,
  review: null
}

/** A board page "Hero" with one frame, its phone version and a component, for Build this. */
async function seedBoard(app: ElectronApplication): Promise<void> {
  const home = await app.evaluate(() => process.env.FORGE_E2E_HOME as string)
  const root = join(sampleDir(home), '.forge/artifacts')
  await mkdir(join(root, 'frames'), { recursive: true })
  await mkdir(join(root, 'components'), { recursive: true })
  const frame = (name: string, size: string): string =>
    `<!-- frame name="${name}" size="${size}" group="hero" -->\n<!doctype html><html><body><h1>${name}</h1><c-button label="Go"></c-button></body></html>\n`
  await writeFile(join(root, 'frames', 'hero.html'), frame('Current × Prompt', 'desktop'))
  await writeFile(join(root, 'frames', 'hero-phone.html'), frame('Current × Prompt', 'phone'))
  await writeFile(
    join(root, 'components', 'button.html'),
    '<!-- component name="Button" kind="primitive" defaults="label=Buy" -->\n<template variant="primary"><a class="btn">{label}</a></template>\n'
  )
  await writeFile(
    join(root, 'pages.json'),
    JSON.stringify({ pages: [{ id: 'hero', name: 'Hero' }] })
  )
  const at = (x: number): unknown => ({ x, y: 0, page: 'hero', notes: [], build: null })
  await writeFile(
    join(root, 'board.json'),
    JSON.stringify({ frames: { hero: at(0), 'hero-phone': at(1400) } })
  )
}

/** The dialogs (frames dlg-*), each opened the way a person opens it. */
export const DIALOGS: Case[] = [
  {
    name: 'dlg-add-mcp',
    frame: 'dlg-add-mcp',
    reach: async (win) => {
      await openSample(win)
      await sidebarRow(win, 'Connectors').click()
      await win.getByRole('button', { name: /Add custom MCP server/ }).click()
      await win.getByLabel('Name').fill('UX co-pilot')
      await win.getByLabel('Server URL').fill('https://app.anedai.com/mcp')
      await win.getByRole('button', { name: 'Advanced' }).click()
      await win.getByRole('combobox', { name: 'Authentication' }).click()
      await win.getByRole('option', { name: 'Bearer token' }).click()
      await win.locator('#mcp-secret').fill('secret-token-12345678')
    }
  },
  {
    name: 'dlg-build-this',
    frame: 'dlg-build-this',
    reach: async (win, app) => {
      await seedBoard(app)
      await openSample(win)
      await win.getByRole('tab', { name: /^Artifacts/ }).click()
      await win.locator('[data-frame-id="hero"]').locator('.art-frame-head').click()
      await win
        .getByRole('button', { name: /Build this/ })
        .first()
        .click()
      await win
        .getByLabel('What should the AI do with it?')
        .fill('Make it the hero on the home page')
    }
  },
  {
    name: 'dlg-confirms',
    frame: 'dlg-confirms',
    reach: async (win) => {
      await openSample(win)
      const row = sidebarRow(win, SAMPLE)
      await row.hover()
      await win.getByTitle('Project actions').first().click()
      await win.getByRole('menuitem', { name: /Move to Trash/ }).click()
      await expect(win.getByRole('alertdialog')).toBeVisible()
    }
  },
  {
    // The third of the frame's three: a web link clicked in Forge.
    name: 'dlg-confirms-link',
    frame: 'dlg-confirms',
    reach: async (win, app) => {
      await openSample(win)
      await app.evaluate(({ BrowserWindow }) =>
        BrowserWindow.getAllWindows()[0].webContents.send('app:open-link', {
          url: 'https://dashboard.stripe.com/test/apikeys'
        })
      )
      await expect(win.getByRole('alertdialog')).toBeVisible()
    }
  },
  {
    name: 'dlg-github-connect',
    frame: 'dlg-github-connect',
    reach: async (win, app) => {
      await answer(app, {
        'github:sign-in': {
          userCode: 'WDJB-M48K',
          verificationUri: 'https://github.com/login/device'
        }
      })
      await openSample(win)
      await win.getByRole('button', { name: /^Save/ }).click()
      await win.getByRole('menuitem', { name: /Connect GitHub/ }).click()
      await expect(win.getByRole('dialog')).toBeVisible()
    }
  },
  {
    name: 'dlg-github-save',
    frame: 'dlg-github-save',
    reach: async (win, app) => {
      await answer(app, {
        'github:account': ACCOUNT,
        'github:status': { connected: false },
        'github:owners': [{ login: 'adolfokrah', kind: 'user' }]
      })
      await openSample(win)
      await win.getByRole('button', { name: /^Save/ }).click()
      await win.getByRole('menuitem', { name: /Save to GitHub/ }).click()
      await expect(win.getByRole('dialog')).toBeVisible()
    }
  },
  {
    name: 'dlg-github-conflict',
    frame: 'dlg-github-conflict',
    reach: async (win, app) => {
      await answer(app, {
        'github:account': ACCOUNT,
        'github:status': { ...CONNECTED, behind: 2 },
        'github:sync': {
          ok: false,
          conflict: true,
          files: ['src/routes/index.tsx', 'src/styles.css']
        }
      })
      await openSample(win)
      await win.getByRole('button', { name: /^Save/ }).click()
      await win.getByRole('menuitem', { name: /Get latest/ }).click()
      await expect(win.getByRole('alertdialog')).toBeVisible()
    }
  },
  {
    name: 'dlg-github-review',
    frame: 'dlg-github-review',
    reach: async (win, app) => {
      await answer(app, {
        'github:account': ACCOUNT,
        'github:status': { ...CONNECTED, mode: 'review', ahead: 2 },
        'github:reviews': [
          {
            number: 4,
            title: 'Terms of service page',
            url: 'https://github.com/adolfokrah/forge-website/pull/4',
            branch: 'forge/terms',
            state: 'merged',
            updatedAt: new Date(Date.now() - 2 * 86400_000).toISOString()
          }
        ]
      })
      await openSample(win)
      await win.getByRole('button', { name: /^Save/ }).click()
      await win.getByRole('menuitem', { name: /Send for review/ }).click()
      await win.getByLabel('Title').fill('New pricing section')
      await win.getByLabel(/Note for the reviewer/).fill('Check the prices on phone size')
    }
  },
  {
    name: 'dlg-publish',
    frame: 'dlg-publish',
    reach: async (win, app) => {
      await answer(app, {
        'hosting:status': {
          site: null,
          suggested: 'forge-website',
          githubConnected: true,
          hasChanges: false
        },
        'hosting:check': { available: true, mine: false, reason: null, url: '' }
      })
      await openSample(win)
      await win
        .getByRole('button', { name: /^Publish/ })
        .first()
        .click()
      await expect(win.getByText('✓ Available.')).toBeVisible()
    }
  }
]
