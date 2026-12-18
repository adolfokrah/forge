import type { Message } from '@renderer/lib/chat-messages'

// Asking for a GitHub star, once, right after Forge has built something for the person.

/** Forge's GitHub page, where the star goes. */
export const FORGE_REPO_URL = 'https://github.com/adolfokrah/forge'

/** True when a reply finished well after `since` and built something: changed a file or made media. */
export function builtSomethingSince(messages: Message[] | undefined, since: number): boolean {
  return (messages ?? []).some(
    (m) =>
      m.role === 'assistant' &&
      m.status === 'done' &&
      !m.error &&
      (m.finishedAt ?? 0) > since &&
      m.parts.some(
        (p) =>
          p.kind === 'media' ||
          (p.kind === 'steps' &&
            p.steps.some((s) => s.added !== undefined || s.removed !== undefined))
      )
  )
}
