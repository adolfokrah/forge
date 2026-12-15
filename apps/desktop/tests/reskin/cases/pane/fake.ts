import type { ElectronApplication } from '@playwright/test'

/**
 * Stands in for what the e2e Sample Shop lacks so the pane looks like the frames: a running
 * preview (no real browser view drawn), a second browser tab, a GitHub copy with changes
 * waiting, and a live site. Call before opening the project.
 */
export async function fakeWorkingProject(app: ElectronApplication): Promise<void> {
  await app.evaluate(({ ipcMain }) => {
    const ok = (data: unknown): unknown => ({ success: true, data })
    const fake = (channel: string, data: unknown): void => {
      ipcMain.removeHandler(channel)
      ipcMain.handle(channel, () => ok(data))
    }
    fake('preview:status', { state: 'running', url: 'http://localhost:5173/' })
    fake('preview:view', null)
    fake('preview:tabs', {
      tabs: [
        { id: 1, site: true, title: 'Forge', url: 'http://localhost:5173/', loading: false },
        {
          id: 2,
          site: false,
          title: 'Codex | OpenAI',
          url: 'https://openai.com/codex',
          loading: false
        }
      ],
      active: 1
    })
    fake('github:account', { login: 'adolfokrah', name: null, avatarUrl: '' })
    fake('github:status', {
      connected: true,
      fullName: 'adolfokrah/forge-website',
      url: 'https://github.com/adolfokrah/forge-website',
      branch: 'main',
      ahead: 3,
      behind: 1,
      autoBackup: false,
      mode: 'direct',
      modeChosen: true,
      requiresReview: false,
      review: null
    })
    fake('hosting:status', {
      site: {
        name: 'forge-website',
        url: 'https://forge-website.forge-app.site',
        publishedAt: new Date(Date.now() - 26 * 3600_000).toISOString()
      },
      suggested: 'forge-website',
      githubConnected: true,
      hasChanges: true
    })
  })
}
