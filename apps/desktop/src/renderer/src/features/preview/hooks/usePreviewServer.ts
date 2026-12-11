import type { UseMutationResult } from '@tanstack/react-query'
import type { PreviewStatus } from '@shared/models'
import { useProjects } from '@renderer/stores/projects'
import { useAppSettings } from '@renderer/queries/settings'
import { openPreviewInBrowser, takeOverPreview, useStartPreview } from '@renderer/queries/preview'

/** The project's preview server: its status, and starting, opening or taking it over. */
export function usePreviewServer(projectId: string): {
  status: PreviewStatus | undefined
  url: string | null
  autoStartPreview: boolean
  start: UseMutationResult<unknown, Error, void>
  openInBrowser: () => void
  takeOver: () => void
} {
  const status = useProjects((s) => s.preview[projectId])
  // "Start the preview automatically" off (Settings): it waits for the Start button.
  const { autoStartPreview } = useAppSettings()
  const start = useStartPreview(projectId)
  const url = status?.state === 'running' ? status.url : null
  return {
    status,
    url,
    autoStartPreview,
    start,
    openInBrowser: () => openPreviewInBrowser(projectId),
    takeOver: () => takeOverPreview(projectId)
  }
}
