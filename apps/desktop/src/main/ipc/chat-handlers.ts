import { ipcMain } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { getProject } from '../services/projects/store'
import { createChat, getChat, listChats, saveMessages } from '../services/chats/store'
import { setChatPrefs } from '../services/chats/prefs'
import { deleteChatAndFiles } from '../services/chats/delete-chat'

const Id = z.string().uuid()
const Prefs = z
  .object({
    model: z.string().min(1).max(200).optional(),
    effort: z.enum(['low', 'medium', 'high']).optional(),
    permissions: z.enum(['ask', 'auto', 'skip']).optional()
  })
  .strict()
// Messages are UI-shaped JSON; cap the size so one chat can't bloat the database.
const Messages = z
  .array(z.unknown())
  .max(5000)
  .refine((m) => JSON.stringify(m).length <= 10 * 1024 * 1024, 'Chat is too large')

export function registerChatHandlers(): void {
  ipcMain.handle('chats:list', async (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('CHAT_LIST_FAILED', async () => {
      await getProject(p.data)
      return listChats(p.data)
    })
  })

  ipcMain.handle('chats:create', async (_e, projectId: unknown, prefs: unknown) => {
    const a = z.tuple([Id, Prefs.optional()]).safeParse([projectId, prefs])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('CHAT_CREATE_FAILED', async () => {
      await getProject(a.data[0])
      return createChat(...a.data)
    })
  })

  ipcMain.handle(
    'chats:set-prefs',
    async (_e, projectId: unknown, chatId: unknown, prefs: unknown) => {
      const a = z.tuple([Id, Id, Prefs]).safeParse([projectId, chatId, prefs])
      if (!a.success) return err('Could not save the chat’s settings.', 'INVALID_PREFS')
      return toResult('CHAT_PREFS_FAILED', async () => setChatPrefs(...a.data))
    }
  )

  ipcMain.handle('chats:get', async (_e, projectId: unknown, chatId: unknown) => {
    const a = z.tuple([Id, Id]).safeParse([projectId, chatId])
    if (!a.success) return err('Unknown chat.', 'INVALID_ID')
    return toResult('CHAT_GET_FAILED', async () => getChat(...a.data))
  })

  ipcMain.handle(
    'chats:save-messages',
    async (_e, projectId: unknown, chatId: unknown, messages: unknown) => {
      const a = z.tuple([Id, Id, Messages]).safeParse([projectId, chatId, messages])
      if (!a.success) return err('Could not save the chat.', 'INVALID_CHAT')
      return toResult('CHAT_SAVE_FAILED', async () => saveMessages(...a.data))
    }
  )

  ipcMain.handle('chats:delete', async (_e, projectId: unknown, chatId: unknown) => {
    const a = z.tuple([Id, Id]).safeParse([projectId, chatId])
    if (!a.success) return err('Unknown chat.', 'INVALID_ID')
    return toResult('CHAT_DELETE_FAILED', async () => (await deleteChatAndFiles(...a.data), null))
  })
}
