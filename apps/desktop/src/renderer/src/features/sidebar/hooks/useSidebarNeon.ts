import { useConnectorList } from '@renderer/queries/connectors'
import { useUi } from '@renderer/stores/ui'

/** The sidebar's Neon entry: shown once the open project has Neon added; opens its full page. */
export function useSidebarNeon(projectId: string): {
  hasNeon: boolean
  neonOpen: boolean
  openNeon: () => void
} {
  const connectors = useConnectorList(projectId)
  const { page, projectPage, go, showTab } = useUi()
  return {
    hasNeon: !!connectors?.some((c) => c.id === 'neon' && c.added),
    neonOpen: page === 'project' && projectPage === 'neon',
    openNeon: () => {
      go('project')
      showTab('neon')
    }
  }
}
