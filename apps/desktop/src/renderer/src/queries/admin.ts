import { useQuery } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'

/** Whether the signed-in GitHub account is one of Forge's admins. Asked once a session. */
export function useIsAdmin(): boolean {
  return (
    useQuery({
      queryKey: ['admin', 'me'],
      queryFn: () => unwrap(window.forge.hosting.isAdmin()),
      staleTime: Infinity,
      retry: false
    }).data ?? false
  )
}
