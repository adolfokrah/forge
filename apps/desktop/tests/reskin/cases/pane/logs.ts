import type { ElectronApplication, Page } from '@playwright/test'
import { openSample } from '../../../e2e/launch'
import type { Case } from '../../cases'

/** Stands in for a live site with a kept log and a live tail (the e2e project has none). */
async function fakeLiveSite(app: ElectronApplication): Promise<void> {
  await app.evaluate(({ ipcMain }) => {
    const site = {
      site: {
        name: 'sample-shop',
        url: 'https://sample-shop.forge-app.site',
        publishedAt: new Date().toISOString()
      },
      suggested: 'sample-shop',
      githubConnected: true,
      hasChanges: false
    }
    ipcMain.removeHandler('hosting:status')
    ipcMain.handle('hosting:status', () => ({ success: true, data: site }))
    ipcMain.removeHandler('hosting:logs')
    ipcMain.handle('hosting:logs', () => ({
      success: true,
      data: {
        lines: [
          { text: '10:41:07 GET  /                    200   38 ms   Accra, GH', level: 'info' },
          { text: '10:41:08 GET  /assets/index.css    200    6 ms', level: 'info' },
          { text: '10:42:15 GET  /install?os=mac      200   41 ms   Lagos, NG', level: 'info' },
          { text: '10:42:16 GET  /mac/Forge.dmg       302    4 ms', level: 'info' },
          {
            text: '10:43:30 GET  /about/team.jpg      404    3 ms   image not found',
            level: 'error'
          },
          { text: '10:44:02 POST /api/contact         200  212 ms', level: 'info' }
        ],
        from: 0,
        to: 0,
        more: true,
        oldest: 1
      }
    }))
    ipcMain.removeHandler('hosting:tail-start')
    ipcMain.handle('hosting:tail-start', (e, projectId: string) => {
      e.sender.send('hosting:tail', { projectId, status: { state: 'on' } })
      for (const line of [
        { text: '10:45:11 GET  /pricing             200   35 ms   London, GB', level: 'info' },
        {
          text: '10:45:19 POST /api/contact         500   18 ms   DATABASE_URL is missing',
          level: 'error'
        },
        { text: '10:45:24 GET  /                    200   29 ms   Kumasi, GH', level: 'info' }
      ])
        e.sender.send('hosting:site-log', { projectId, line })
      return { success: true, data: undefined }
    })
  })
}

/** Stands in for a preview that fails to start, with what it printed. */
async function fakeFailedPreview(app: ElectronApplication, win: Page): Promise<void> {
  await app.evaluate(({ ipcMain }) => {
    ipcMain.removeHandler('preview:start')
    ipcMain.handle('preview:start', (e, projectId: string) => {
      for (const line of [
        "Error: Cannot find module './PricingCard'",
        '  at src/routes/index.tsx:12'
      ])
        e.sender.send('preview:log', { projectId, line })
      e.sender.send('preview:status', {
        projectId,
        status: { state: 'failed', message: 'The site couldn’t start after the last change.' }
      })
      return { success: true, data: undefined }
    })
  })
  // Forge has no Start button (the AI starts apps): ask for a start the way it would.
  await win.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('forge.projects') ?? '{}') as {
      state?: { currentId?: string }
    }
    const forge = (window as unknown as { forge: { preview: { start: (id: string) => unknown } } })
      .forge
    return forge.preview.start(saved.state?.currentId ?? '')
  })
}

/** The pane's logs dock, and the preview's problem states. */
export const PANE_LOGS: Case[] = [
  {
    name: 'logs',
    frame: 'split-logs',
    reach: async (win, app) => {
      await fakeLiveSite(app)
      await openSample(win)
      await win.getByRole('button', { name: 'Show logs' }).click()
      await win.getByRole('tab', { name: /Live site/ }).click()
      await win.getByText('DATABASE_URL is missing').waitFor()
    }
  },
  {
    name: 'preview-problems',
    frame: 'preview-problems',
    reach: async (win, app) => {
      await openSample(win)
      await fakeFailedPreview(app, win)
      await win.getByText('The preview stopped').waitFor()
    }
  }
]
