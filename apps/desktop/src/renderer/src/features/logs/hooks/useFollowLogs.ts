import { useEffect, useRef } from 'react'

/** Keeps the open log panel scrolled to the newest line; attach `body` to the scroller. */
export function useFollowLogs(
  lines: readonly unknown[],
  open: boolean
): { body: React.RefObject<HTMLDivElement | null> } {
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (open) body.current?.scrollTo({ top: body.current.scrollHeight })
  }, [lines, open])
  return { body }
}
