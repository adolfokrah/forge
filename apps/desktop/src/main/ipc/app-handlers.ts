import { app, ipcMain } from 'electron'
import { toResult } from '../lib/result'
import { setTitleBarTheme } from '../services/system/title-bar'
import { checkNow, installNow, updateStatus } from '../services/updates/updater'

export function registerAppHandlers(): void {
  ipcMain.handle('update:status', () => toResult('UPDATE_FAILED', async () => updateStatus()))
  ipcMain.handle('update:check', () => toResult('UPDATE_FAILED', async () => checkNow()))
  ipcMain.handle('update:install', () =>
    toResult('UPDATE_FAILED', async () => (installNow(), null))
  )

  // Windows/Linux: the window buttons drawn over the title bar follow Forge's theme.
  ipcMain.handle('app:titlebar-theme', (e, theme: unknown) =>
    toResult('APP_THEME_FAILED', async () => setTitleBarTheme(e.sender, theme))
  )

  ipcMain.handle('app:get-info', () =>
    toResult('APP_INFO_FAILED', async () => ({
      name: app.getName(),
      version: app.getVersion(),
      platform: process.platform
    }))
  )
}
