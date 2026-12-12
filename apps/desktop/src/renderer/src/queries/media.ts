import { unwrap } from '@renderer/lib/query'

// The project's images and videos, shown in the chat: the AI's own (.forge/generated)
// and any it shows with markdown.

/** Where the window loads one from (main serves it, see media/protocol.ts). */
export const mediaUrl = (projectId: string, path: string): string =>
  `forge-media://${projectId}/${path.split('/').map(encodeURIComponent).join('/')}`

/** Opens one in the computer's own viewer. */
export function openMedia(projectId: string, path: string): Promise<null> {
  return unwrap(window.forge.files.openMedia(projectId, path))
}
