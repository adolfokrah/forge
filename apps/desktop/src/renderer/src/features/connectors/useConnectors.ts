import type { ConnectorInfo } from '@shared/models'
import { useConnectorList } from '@renderer/queries/connectors'

/** The project's connectors, refreshed whenever one is added, removed or set up. */
export function useConnectors(projectId: string): ConnectorInfo[] | null {
  return useConnectorList(projectId)
}

// Kept here too: the chat and its tests read it from this file.
export { splitConnectorMarkers } from './lib/chat-markers'
