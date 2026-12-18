import type { Message } from '@renderer/lib/chat-messages'

// Asking for a GitHub star, once, after Forge has done something for the person.

/** Forge's GitHub page, where the star goes. */
export const FORGE_REPO_URL = 'https://github.com/adolfokrah/forge'

/** True when a reply in these messages finished well after `since` (one from this session). */
export function finishedReplySince(messages: Message[] | undefined, since: number): boolean {
  return (messages ?? []).some(
    (m) => m.role === 'assistant' && m.status === 'done' && !m.error && (m.finishedAt ?? 0) > since
  )
}
