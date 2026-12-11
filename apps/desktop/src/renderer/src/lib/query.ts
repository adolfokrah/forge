import { QueryClient } from '@tanstack/react-query'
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
