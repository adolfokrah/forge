import { useQuery } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'

/** The local address of a phone app's page with its QR code, while its dev server runs. */
export function usePhonePage(projectId: string, running: boolean): string | null {
  const q = useQuery({
    queryKey: ['mobile-page', projectId],
    queryFn: () => unwrap(window.forge.mobile.page(projectId)),
    enabled: running,
    staleTime: Infinity
  })
  return running ? (q.data ?? null) : null
}

/** Opens a page (a store's sign-up) in the person's own browser. */
export function openInBrowser(url: string): void {
  void window.forge.app.openLinkIn(url, 'external')
}
