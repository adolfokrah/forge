import { useQuery } from '@tanstack/react-query'
import type { ConnectorInfo } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

export const connectorsKey = (projectId: string) => ['connectors', projectId] as const

/** The project's connectors (added or not), refreshed when one is added, removed or set up. */
export function useConnectorList(projectId: string): ConnectorInfo[] | null {
  return (
    useQuery({
      queryKey: connectorsKey(projectId),
      queryFn: () => unwrap(window.forge.connectors.list(projectId))
    }).data ?? null
  )
}

/** Looks at connectors again after one is added, removed or set up. */
export function refreshConnectors(projectId?: string): Promise<void> {
  return queryClient.invalidateQueries({
    queryKey: projectId ? connectorsKey(projectId) : ['connectors']
  })
}
