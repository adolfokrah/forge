import { useEffect } from 'react'
import { QueryClient, useQueryClient } from '@tanstack/react-query'
import type { IpcResult } from '@shared/ipc-types'

// Data the renderer reads from the main process, cached so reopening a view shows what it
// had right away and refreshes in the background.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 10 * 60_000,
      refetchOnWindowFocus: true,
      refetchOnReconnect: false,
      retry: 1
    }
  }
})

/** The data of an IPC result, or an error with its message (for useQuery/useMutation). */
export async function unwrap<T>(result: Promise<IpcResult<T>> | IpcResult<T>): Promise<T> {
  const r = await result
  if (r.success) return r.data
  throw new Error(r.error.message)
}

/** Looks again at a project's Neon data when it may have changed: after an AI reply,
 * a restored version or changes from GitHub. */
export function useNeonRefresh(projectId: string): void {
  const client = useQueryClient()
  useEffect(() => {
    const refresh = (id: string): void => {
      // Neon keys are ['neon', <section>, projectId, ...]: database, storage and accounts.
      if (id === projectId)
        void client.invalidateQueries({
          predicate: (q) => q.queryKey[0] === 'neon' && q.queryKey[2] === projectId
        })
    }
    const offs = [
      window.forge.agents.onEvent(({ projectId: id, event }) => {
        if (event.type === 'done') refresh(id)
      }),
      window.forge.history.onChanged(({ projectId: id }) => refresh(id)),
      window.forge.github.onProjectChanged(({ projectId: id }) => refresh(id))
    ]
    return () => offs.forEach((off) => off())
  }, [client, projectId])
}
