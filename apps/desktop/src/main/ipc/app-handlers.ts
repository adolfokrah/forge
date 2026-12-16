import { app, ipcMain } from 'electron'
import { z } from 'zod'
import { setChatOnScreen } from '../services/system/notify'
import { err, toResult } from '../lib/result'
import { openLinkIn } from '../services/system/open-link'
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

  ipcMain.handle('app:chat-on-screen', (_e, chatId: unknown) => {
    const id = z.string().uuid().nullable().safeParse(chatId)
    if (!id.success) return err('Unknown chat.', 'INVALID_ID')
    return toResult('APP_CHAT_ON_SCREEN_FAILED', async () => (setChatOnScreen(id.data), null))
  })

  // A link the person chose to open in Forge's browser (a preview tab) or their own.
  ipcMain.handle('app:open-link-in', (_e, url: unknown, where: unknown) => {
    const a = z
      .tuple([z.string().url().max(2048), z.enum(['forge', 'external'])])
      .safeParse([url, where])
    if (!a.success) return err('That link can’t be opened.', 'INVALID_LINK')
    return toResult('APP_OPEN_LINK_FAILED', () => openLinkIn(...a.data))
  })

  ipcMain.handle('app:get-info', () =>
    toResult('APP_INFO_FAILED', async () => ({
      name: app.getName(),
      version: app.getVersion(),
      platform: process.platform
    }))
  )
}
