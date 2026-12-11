import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { UpdateStatus } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

const IDLE: UpdateStatus = { state: 'idle' }

export const updatesKey = ['updates'] as const

/** Where Forge's own update is up to; main pushes each change. */
export function useUpdateStatus(): UpdateStatus {
  const client = useQueryClient()
  const status =
    useQuery({
      queryKey: updatesKey,
      queryFn: () => unwrap(window.forge.updates.status()),
      staleTime: Infinity
    }).data ?? IDLE
  useEffect(
    () => window.forge.updates.onStatus((next) => client.setQueryData(updatesKey, next)),
    [client]
  )
  return status
}

/** Asks main to look for an update. Its data is false when this Forge can't update itself. */
export function checkForUpdates(): ReturnType<typeof window.forge.updates.check> {
  return window.forge.updates.check()
}

/** Restarts Forge into the downloaded update. */
export function installUpdate(): void {
  void window.forge.updates.install()
}
