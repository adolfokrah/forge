import { useQuery } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'

/** A phone app's Expo Go address and QR code, while its dev server runs. */
export function useMobileConnect(
  projectId: string,
  running: boolean
): { data: { url: string; qr: string } | undefined; error: string | null } {
  const q = useQuery({
    queryKey: ['mobile-connect', projectId, running],
    queryFn: () => unwrap(window.forge.mobile.connect(projectId)),
    enabled: running,
    staleTime: 60_000,
    retry: 1
  })
  return { data: q.data, error: q.error ? q.error.message : null }
}

/** Opens a page (a store's sign-up) in the person's own browser. */
export function openInBrowser(url: string): void {
  void window.forge.app.openLinkIn(url, 'external')
}
