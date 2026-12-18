import type { TerminalSession } from '@shared/models'

/** The terminal to show: the one picked, while it's still open, else the newest. */
export function shownTerminal(
  sessions: TerminalSession[],
  picked: string | undefined
): string | null {
  if (picked && sessions.some((s) => s.id === picked)) return picked
  return sessions.at(-1)?.id ?? null
}

/** The terminal to show after closing one: its neighbour on the left, else on the right. */
export function neighbourOf(sessions: TerminalSession[], closing: string): string | null {
  const i = sessions.findIndex((s) => s.id === closing)
  if (i < 0) return null
  return sessions[i - 1]?.id ?? sessions[i + 1]?.id ?? null
}
