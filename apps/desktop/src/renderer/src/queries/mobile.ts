import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { ProjectApps } from '@shared/models'
import { unwrap } from '@renderer/lib/query'
import { useProjects } from '@renderer/stores/projects'

/** The local address of a mobile app's page with its QR code (it says when the app is still starting). */
export function usePhonePage(projectId: string, enabled: boolean): string | null {
  const q = useQuery({
    queryKey: ['mobile-page', projectId],
    queryFn: () => unwrap(window.forge.mobile.page(projectId)),
    enabled,
    staleTime: Infinity
  })
  return enabled ? (q.data ?? null) : null
}

/** What the project runs: a website, a mobile app, or both (checked again as its preview changes). */
export function useProjectApps(projectId: string): ProjectApps | null {
  const state = useProjects((s) => s.preview[projectId]?.state)
  const q = useQuery({
    queryKey: ['project-apps', projectId, state],
    queryFn: () => unwrap(window.forge.mobile.apps(projectId)),
    placeholderData: keepPreviousData
  })
  return q.data ?? null
}

/** The local address of a mobile app's QR code page. */
export async function phonePageUrl(projectId: string): Promise<string> {
  return unwrap(window.forge.mobile.page(projectId))
}

/** Opens a page (a store's sign-up) in the person's own browser. */
export function openInBrowser(url: string): void {
  void window.forge.app.openLinkIn(url, 'external')
}
