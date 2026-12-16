import type { UseMutationResult } from '@tanstack/react-query'
import type { PreviewStatus } from '@shared/models'
import { useProjects } from '@renderer/stores/projects'
import { openPreviewInBrowser, takeOverPreview, useStartPreview } from '@renderer/queries/preview'
import { usePreviewStatusSync } from './usePreviewStatusSync'

/** The project's preview server: its status, and starting, opening or taking it over. */
export function usePreviewServer(
  projectId: string,
  /** The pane is on screen: its status is kept fresh while it isn't running. */
  shown: boolean
): {
  status: PreviewStatus | undefined
  url: string | null
  start: UseMutationResult<unknown, Error, void>
  openInBrowser: () => void
  takeOver: () => void
} {
  const status = useProjects((s) => s.preview[projectId])
  const start = useStartPreview(projectId)
  usePreviewStatusSync(projectId, shown)
  const url = status?.state === 'running' ? status.url : null
  return {
    status,
    url,
    start,
    openInBrowser: () => openPreviewInBrowser(projectId),
    takeOver: () => takeOverPreview(projectId)
  }
}
