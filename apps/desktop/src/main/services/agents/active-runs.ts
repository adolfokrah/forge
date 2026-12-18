import { withdrawAll, withdrawChat } from './prompts'

// The agent turns running now: one per chat, so several chats in a project can work at once.

/** Running turns by chat id. */
export const active = new Map<
  string,
  { projectId: string; done: Promise<void>; cancel: () => void }
>()

/** True while an agent turn is running in any chat of this project. */
export function isBusy(projectId: string): boolean {
  for (const run of active.values()) if (run.projectId === projectId) return true
  return false
}

/** True while an agent turn is running in this chat. */
export function isChatBusy(chatId: string): boolean {
  return active.has(chatId)
}

/**
 * Stops a chat's turn, withdrawing any questions it is waiting on. Without a chat, stops
 * every turn in the project (it is being removed).
 */
export function cancelMessage(projectId: string, chatId?: string): void {
  if (chatId) {
    withdrawChat(chatId)
    const run = active.get(chatId)
    if (run?.projectId === projectId) run.cancel()
    return
  }
  withdrawAll(projectId)
  for (const run of active.values()) if (run.projectId === projectId) run.cancel()
}

/** Stops every running turn (the app is quitting). */
export function cancelAll(): void {
  for (const run of active.values()) run.cancel()
}
