import { useConnectorList } from '@renderer/queries/connectors'
import { useUi } from '@renderer/stores/ui'

/** The sidebar's Neon entry: shown once the open project has Neon added; opens its tab. */
export function useSidebarNeon(projectId: string): { hasNeon: boolean; openNeon: () => void } {
  const connectors = useConnectorList(projectId)
  const { go, showTab } = useUi()
  return {
    hasNeon: !!connectors?.some((c) => c.id === 'neon' && c.added),
    openNeon: () => {
      go('project')
      showTab('neon')
    }
  }
}
