import type { Project } from '@shared/models'
import { useUi, type Page } from '@renderer/stores/ui'
import { useCurrentProject } from '@renderer/queries/projects'

/** Which page the window shows, the open project, and moving between pages. */
export function useAppPage(): {
  page: Page
  go: (page: Page) => void
  closeAppSettings: () => void
  project: Project | undefined
} {
  const { page, go, closeAppSettings } = useUi()
  const project = useCurrentProject()
  return { page, go, closeAppSettings, project }
}
