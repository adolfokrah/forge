import { useLayoutEffect, useRef } from 'react'

/** Keeps a scroll box at its newest content after every render, like the chat's auto-scroll. */
export function useStickToBottom(): { scrollRef: React.RefObject<HTMLDivElement | null> } {
  const scrollRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  })
  return { scrollRef }
}
