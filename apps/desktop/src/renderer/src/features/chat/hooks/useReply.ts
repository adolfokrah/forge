import { useChat } from '@renderer/stores/chat'

/** The open chat's last reply: its status, whether it's still going, and stopping it. */
export function useReply(projectId: string): {
  lastStatus: 'working' | 'done' | 'failed' | null
  working: boolean
  cancel: (projectId: string) => void
} {
  const cancel = useChat((s) => s.cancel)
  // Only what the box needs about the reply: whether it's still going.
  const lastStatus = useChat((s) => {
    const list = s.messages[s.currentChat[projectId] ?? '']
    const last = list?.[list.length - 1]
    return last?.role === 'assistant' ? last.status : null
  })
  const working = lastStatus === 'working'
  return { lastStatus, working, cancel }
}
