import { useHostingStatus } from '@renderer/queries/hosting'
import { useConnectorList } from '@renderer/queries/connectors'
import { useNeonRefresh } from '@renderer/queries/events'

/** What decides the tabs that come and go (a live site, Neon, added connectors); keeps Neon's data fresh. */
export function useOptionalTabs(projectId: string): {
  isLive: boolean
  hasNeon: boolean
  connectorCount: number
} {
  // Keeps the Neon tab's cached data fresh even while another tab is showing.
  useNeonRefresh(projectId)
  // The Analytics tab exists only while the site is published on Forge hosting.
  const isLive = !!useHostingStatus(projectId)?.site
  // The Neon tab (database and storage) exists only in projects with Neon added.
  const connectors = useConnectorList(projectId)
  const hasNeon = !!connectors?.some((c) => c.id === 'neon' && c.added)
  const connectorCount = connectors?.filter((c) => c.added).length ?? 0
  return { isLive, hasNeon, connectorCount }
}
