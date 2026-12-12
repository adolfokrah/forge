import { useEffect, useState } from 'react'
import { onPreviewPageError } from '@renderer/queries/preview'
import { useProjects } from '@renderer/stores/projects'

/**
 * The error the site shows instead of its page (a server error, the error overlay, a
 * crash), or null while it's fine, plus what the preview printed, for the AI.
 */
export function usePreviewPageError(projectId: string): {
  message: string | null
  logs: () => string
} {
  const [message, setMessage] = useState<string | null>(null)
  useEffect(() => onPreviewPageError(({ message }) => setMessage(message)), [])
  const logs = (): string => (useProjects.getState().logs[projectId] ?? []).join('\n')
  return { message, logs }
}
