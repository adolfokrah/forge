import type { BackgroundTask } from '@shared/models'
import { useChat } from '@renderer/stores/chat'

const NONE: BackgroundTask[] = []

/** What the open chat's running reply left going in the background ([] when nothing). */
export function useBackgroundTasks(projectId: string): BackgroundTask[] {
  return useChat((s) => {
    const list = s.messages[s.currentChat[projectId] ?? '']
    const last = list?.[list.length - 1]
    return last?.role === 'assistant' && last.status === 'working'
      ? (last.background ?? NONE)
      : NONE
  })
}
