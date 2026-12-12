import { useMemo } from 'react'
import type { Part } from '@renderer/lib/chat-messages'
import { useProject } from '@renderer/queries/projects'
import { linkedMedia } from '../lib/media'

/**
 * Files a reply already shows with markdown images. Their automatic tiles are left out,
 * so an image the AI saved and then put in its text shows once.
 */
export function useLinkedMedia(projectId: string, parts: Part[]): Set<string> {
  const project = useProject(projectId)
  return useMemo(
    () =>
      linkedMedia(
        parts.flatMap((p) => (p.kind === 'text' ? [p.text] : [])),
        project?.path ?? ''
      ),
    [parts, project?.path]
  )
}
