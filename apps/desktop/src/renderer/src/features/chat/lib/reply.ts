import type { Message, Part } from '@renderer/lib/chat-messages'

// The row under a finished reply (Copy, Retry, when) and the working line above it.

/** A reply's words, for Copy: its text parts without the card markers. */
export function replyText(parts: Part[]): string {
  return parts
    .flatMap((p) => (p.kind === 'text' ? [p.text] : []))
    .join('\n\n')
    .split('\n')
    .filter((line) => !/^\[(connect|preview):[^\]]*\]$/.test(line.trim()))
    .join('\n')
    .trim()
}

/** "Just now", "5m ago", "2h ago", "3d ago", then the date. */
export function replyAgo(at: number, now = Date.now()): string {
  const s = (now - at) / 1000
  if (s < 60) return 'Just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`
  return new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

/** The message a reply answered (to ask it again), or null. */
export function askedBefore(messages: Message[], replyIndex: number): string | null {
  for (let i = replyIndex - 1; i >= 0; i--) {
    const m = messages[i]
    if (m.role === 'user') return m.text
  }
  return null
}

/** The working line: what the AI is doing and for how long ("Working · 6s"). */
export function workingText({
  quiet,
  started,
  waiting = false,
  seconds
}: {
  quiet: boolean
  started: boolean
  /** Only work the AI left running in the background is left. */
  waiting?: boolean
  seconds: number | null
}): string {
  if (quiet) return 'No word from the AI for 2 minutes. It may still be working; you can stop it.'
  const what = waiting ? 'Waiting for background work' : started ? 'Working' : 'Thinking'
  return seconds === null ? `${what}…` : `${what} · ${elapsed(seconds)}`
}

/** "6s", "1m 05s". */
export function elapsed(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`
}
