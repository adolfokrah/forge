import { useHostingStatus } from '@renderer/queries/hosting'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'

/** A project's live site, and "Manage": opens the project at its plan. */
export function useSiteRow(projectId: string): {
  site: NonNullable<ReturnType<typeof useHostingStatus>>['site'] | undefined
  manage: () => void
} {
  const site = useHostingStatus(projectId)?.site
  const open = useProjects((s) => s.open)
  const { go, openBilling } = useUi()
  const manage = (): void => {
    open(projectId)
    go('project')
    openBilling('plan')
  }
  return { site, manage }
}
