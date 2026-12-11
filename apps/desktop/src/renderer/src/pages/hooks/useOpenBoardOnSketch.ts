import { useEffect, useRef } from 'react'
import { useChat } from '@renderer/stores/chat'
import { shouldOpenBoard, type Tab } from '../lib/project-tabs'

/** When the AI starts sketching frames during a reply, the board opens to show them. */
export function useOpenBoardOnSketch(
  projectId: string,
  frameCount: number | undefined,
  tab: Tab,
  show: (t: Tab) => void
): void {
  const chatId = useChat((s) => s.currentChat[projectId])
  const replying = useChat((s) => {
    const m = chatId ? s.messages[chatId]?.at(-1) : undefined
    return m?.role === 'assistant' && m.status === 'working'
  })
  const lastCount = useRef(frameCount)
  useEffect(() => {
    const before = lastCount.current
    lastCount.current = frameCount
    if (shouldOpenBoard({ replying, before, frameCount, tab })) {
      const t = setTimeout(() => show('artifacts'), 0)
      return () => clearTimeout(t)
    }
    return undefined
  }, [frameCount]) // eslint-disable-line react-hooks/exhaustive-deps
}
