import { useMemo } from 'react'
import type { Part } from '@renderer/lib/chat-messages'
import { useProject } from '@renderer/queries/projects'
import { linkedMedia, mentionedMedia } from '../lib/media'

/**
 * What a reply's text says about its media. `linked`: files it already shows with
 * markdown images (their tiles are left out, so an image shows once). `mentioned`:
 * files it names, for the "used" marker on a grid of images.
 */
export function useReplyMedia(
  projectId: string,
  parts: Part[]
): { linked: Set<string>; mentioned: Set<string> } {
  const project = useProject(projectId)
  return useMemo(() => {
    const texts = parts.flatMap((p) => (p.kind === 'text' ? [p.text] : []))
    const paths = parts.flatMap((p) => (p.kind === 'media' ? p.items.map((m) => m.path) : []))
    return {
      linked: linkedMedia(texts, project?.path ?? ''),
      mentioned: mentionedMedia(texts, paths)
    }
  }, [parts, project?.path])
}
