import type { ChatPrefs, PermissionLevel } from '@shared/models'
import { getPermissionLevel, onPermissionChange } from '../settings/permissions'
import { getChatPrefs, updateChatPrefs } from './store'

// Each chat's own choices (model, thinking level, permission level). A chat without its own
// permission level (one from before chats kept them) follows the project's.

const listeners = new Set<{ chatId: string; cb: (level: PermissionLevel) => void }>()

/** How much the AI asks in this chat. */
export function chatPermissionLevel(projectId: string, chatId: string): PermissionLevel {
  return getChatPrefs(projectId, chatId).permissions ?? getPermissionLevel(projectId)
}

/** Changes some of a chat's choices; a reply in progress follows a new permission level. */
export function setChatPrefs(projectId: string, chatId: string, patch: ChatPrefs): ChatPrefs {
  const prefs = updateChatPrefs(projectId, chatId, patch)
  if (patch.permissions) for (const l of listeners) if (l.chatId === chatId) l.cb(patch.permissions)
  return prefs
}

/** Calls `cb` when this chat's permission level changes; returns the unsubscribe. */
export function onChatPermissionChange(
  projectId: string,
  chatId: string,
  cb: (level: PermissionLevel) => void
): () => void {
  const listener = { chatId, cb }
  listeners.add(listener)
  // The project's level counts only for a chat that has none of its own.
  const unwatchProject = onPermissionChange(projectId, (level) => {
    if (!getChatPrefs(projectId, chatId).permissions) cb(level)
  })
  return () => {
    listeners.delete(listener)
    unwatchProject()
  }
}
