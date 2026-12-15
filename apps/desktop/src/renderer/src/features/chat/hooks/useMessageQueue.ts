import { useEffect, useRef } from 'react'
import { useChat } from '@renderer/stores/chat'
import { useQueue, type Queued } from '@renderer/stores/queue'

export type { Queued }

/** Messages written while Forge works, waiting their turn. */
export function useMessageQueue({
  projectId,
  lastStatus,
  blocked
}: {
  projectId: string
  lastStatus: 'working' | 'done' | 'failed' | null
  blocked: boolean
}): {
  queued: Queued[]
  queue: ReturnType<typeof useQueue.getState>
  sendNow: (id: string) => void
} {
  const send = useChat((s) => s.send)
  // Messages written while Forge works wait here and go one at a time, like Claude Code.
  const queued = useQueue((s) => s.items[projectId]) ?? []
  const queue = useQueue()
  const sendQueued = (): void => {
    const next = queue.shift(projectId)
    if (next) void send(projectId, next.text, next.modelId, next.attachments, next.options)
  }
  // "Send now" on a paused queue: that message goes first, the rest wait their turn.
  const sendNow = (id: string): void => {
    const q = queued.find((x) => x.id === id)
    if (!q) return
    queue.remove(projectId, id)
    void send(projectId, q.text, q.modelId, q.attachments, q.options)
  }
  // When a reply finishes, the next queued message goes. After Stop or an error
  // the queue waits for "Send now", so nothing runs that the person didn't expect.
  const prevStatus = useRef(lastStatus)
  useEffect(() => {
    const was = prevStatus.current
    prevStatus.current = lastStatus
    if (was === 'working' && lastStatus === 'done' && !blocked) {
      const t = setTimeout(sendQueued, 300)
      return () => clearTimeout(t)
    }
    return undefined
  }, [lastStatus]) // eslint-disable-line react-hooks/exhaustive-deps
  return { queued, queue, sendNow }
}
