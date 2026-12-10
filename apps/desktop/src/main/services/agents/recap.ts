// When a chat's AI conversation starts fresh (the person switched between Claude and
// GPT, or the saved conversation is gone), the AI hasn't seen what was said before.
// The first message of the fresh conversation then carries a short recap: what the
// person and the AI wrote, never tool output, attachments or anything else.

const MAX_MESSAGES = 20
const MAX_EACH = 1500
const MAX_TOTAL = 12_000
export const RECAP_HEADING = "Earlier in this chat (for context; don't repeat it):"

interface Said {
  who: 'Person' | 'AI'
  text: string
}

/** The words of one stored message (chat store rows are the UI's own shape). */
function said(m: unknown): Said | null {
  if (typeof m !== 'object' || m === null) return null
  const msg = m as { role?: unknown; text?: unknown; parts?: unknown }
  if (msg.role === 'user' && typeof msg.text === 'string' && msg.text.trim())
    return { who: 'Person', text: msg.text.trim() }
  if (msg.role === 'assistant' && Array.isArray(msg.parts)) {
    const text = msg.parts
      .filter(
        (p): p is { kind: 'text'; text: string } => p?.kind === 'text' && typeof p.text === 'string'
      )
      .map((p) => p.text)
      .join('')
      .trim()
    return text ? { who: 'AI', text } : null
  }
  return null
}

function clip(text: string): string {
  return text.length > MAX_EACH ? `${text.slice(0, MAX_EACH - 1)}…` : text
}

/**
 * A recap of the chat before the message being sent now, or null when there's nothing
 * earlier. `messages` are the chat's stored messages; the one being sent (and the empty
 * reply waiting for it) may already be among them and are left out.
 */
export function chatRecap(messages: unknown[], sending: string): string | null {
  const list = [...messages]
  const last = list.at(-1) as { role?: unknown; parts?: unknown[] } | undefined
  if (last?.role === 'assistant' && !said(last)) list.pop()
  const prev = said(list.at(-1))
  if (prev?.who === 'Person' && prev.text === sending.trim()) list.pop()

  const lines = list
    .map(said)
    .filter((s): s is Said => !!s)
    .slice(-MAX_MESSAGES)
    .map((s) => `${s.who}: ${clip(s.text)}`)
  // Oldest go first when it's too long.
  while (lines.length && lines.join('\n\n').length > MAX_TOTAL) lines.shift()
  if (!lines.length) return null
  return `${RECAP_HEADING}\n\n${lines.join('\n\n')}\n\n---\n\n`
}
