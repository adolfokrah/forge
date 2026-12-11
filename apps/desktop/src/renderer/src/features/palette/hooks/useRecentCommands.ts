import { useState } from 'react'

const RECENT_KEY = 'forge.palette.recent'
const readRecent = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}

/** The commands run lately (newest first), remembered across launches. */
export function useRecentCommands(): { recent: string[]; remember: (id: string) => void } {
  const [recent, setRecent] = useState<string[]>(readRecent)
  const remember = (cId: string): void => {
    const next = [cId, ...recent.filter((id) => id !== cId)].slice(0, 10)
    setRecent(next)
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    } catch {
      // Remembering recent commands is a convenience only.
    }
  }
  return { recent, remember }
}
