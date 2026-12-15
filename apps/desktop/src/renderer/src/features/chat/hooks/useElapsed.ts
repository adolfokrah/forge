import { useEffect, useState } from 'react'

/** Whole seconds since `startedAt`, ticking while `running`; null when the start isn't known. */
export function useElapsed(startedAt: number | undefined, running: boolean): number | null {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running || !startedAt) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [running, startedAt])
  return startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : null
}
