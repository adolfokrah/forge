import { useHostingStatus } from '@renderer/queries/hosting'
import { useConnectorList } from '@renderer/queries/connectors'
import { useNeonRefresh } from '@renderer/queries/events'

/** What decides the views that come and go (a live site, Neon); keeps Neon's data fresh. */
export function useOptionalTabs(projectId: string): {
  isLive: boolean
  hasNeon: boolean
} {
  // Keeps the Neon page's cached data fresh even while another tab is showing.
  useNeonRefresh(projectId)
  // The Analytics tab exists only while the site is published on Forge hosting.
  const isLive = !!useHostingStatus(projectId)?.site
  // The Neon page (database and storage) exists only in projects with Neon added.
  const connectors = useConnectorList(projectId)
  const hasNeon = !!connectors?.some((c) => c.id === 'neon' && c.added)
  return { isLive, hasNeon }
}
