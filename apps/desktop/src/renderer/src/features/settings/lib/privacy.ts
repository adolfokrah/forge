// What the daily usage note holds (services/usage/heartbeat.ts), in plain words.

/** What the note sends. */
export const SENT = [
  'Forge version and system (Mac, Windows, Linux)',
  'That Forge was opened today',
  'A random ID, not linked to you',
  'Which AI is set up, and whether a site is published'
]

/** What it never sends. */
export const NEVER_SENT = [
  'Your projects, files or code',
  'Your chats with the AI',
  'Secrets, keys or account details'
]
