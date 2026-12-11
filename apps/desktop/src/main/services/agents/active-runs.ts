import { withdrawAll } from './prompts'

// The agent turn running in each project (one at a time per project).

/** Running turns by project. */
export const active = new Map<
  string,
  { done: Promise<void>; cancel: () => void; chatId?: string }
>()

/** True while an agent turn is running in this project. */
export function isBusy(projectId: string): boolean {
  return active.has(projectId)
}

/** Stops the project's turn, withdrawing any questions it is waiting on. */
export function cancelMessage(projectId: string): void {
  withdrawAll(projectId)
  active.get(projectId)?.cancel()
}

/** Stops every running turn (the app is quitting). */
export function cancelAll(): void {
  for (const run of active.values()) run.cancel()
}
