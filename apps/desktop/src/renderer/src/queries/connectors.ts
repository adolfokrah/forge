import { useMutation, useQuery, type UseMutationResult } from '@tanstack/react-query'
import type { ConnectorInfo } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

export const connectorsKey = (projectId: string) => ['connectors', projectId] as const

/** The project's connectors (added or not), refreshed when one is added, removed or set up. */
export function useConnectorList(projectId: string): ConnectorInfo[] | null {
  return (
    useQuery({
      queryKey: connectorsKey(projectId),
      queryFn: () => unwrap(window.forge.connectors.list(projectId))
    }).data ?? null
  )
}

/** Looks at connectors again after one is added, removed or set up. */
export function refreshConnectors(projectId?: string): Promise<void> {
  return queryClient.invalidateQueries({
    queryKey: projectId ? connectorsKey(projectId) : ['connectors']
  })
}

/** Shows a changed list right away, then lets every view look again. */
function changed(projectId: string, next: ConnectorInfo[] | null): void {
  if (next) queryClient.setQueryData(connectorsKey(projectId), next)
  void refreshConnectors(projectId)
}

/** Adds a connector to the project or removes it. */
export function useConnectorToggle(
  projectId: string
): UseMutationResult<ConnectorInfo[], Error, { id: string; add: boolean }> {
  return useMutation({
    mutationFn: ({ id, add }: { id: string; add: boolean }) =>
      unwrap(
        add
          ? window.forge.connectors.add(projectId, id)
          : window.forge.connectors.remove(projectId, id)
      ),
    onSuccess: (next) => changed(projectId, next)
  })
}

/** Saves a connector's account key (null removes it). Keys live in the Keychain. */
export function useConnectorAccount(
  projectId: string
): UseMutationResult<null, Error, { id: string; token: string | null }> {
  return useMutation({
    mutationFn: ({ id, token }: { id: string; token: string | null }) =>
      unwrap(window.forge.connectors.setAccount(id, token)),
    onSuccess: () => changed(projectId, null)
  })
}

/** "Connect with <service>" in the browser, or signs out of it (token: null). */
export function useConnectorOAuth(
  projectId: string
): UseMutationResult<unknown, Error, { id: string; connect: boolean }> {
  return useMutation({
    mutationFn: ({ id, connect }: { id: string; connect: boolean }) =>
      connect
        ? unwrap(window.forge.connectors.oauthConnect(id))
        : unwrap(window.forge.connectors.oauthDisconnect(id)),
    onSuccess: () => changed(projectId, null)
  })
}

/** After signing in, asks the service for the site's own key (Resend: sending-only). */
export function useMakeSiteKey(
  projectId: string
): UseMutationResult<ConnectorInfo[], Error, string> {
  return useMutation({
    mutationFn: (id: string) => unwrap(window.forge.connectors.makeSiteKey(projectId, id)),
    onSuccess: (next) => changed(projectId, next)
  })
}

/** Saves a connector's secrets into the project's .env.local. */
export function useConnectorSecrets(
  projectId: string
): UseMutationResult<ConnectorInfo[], Error, { id: string; values: Record<string, string> }> {
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: Record<string, string> }) =>
      unwrap(window.forge.connectors.setSecrets(projectId, id, values)),
    onSuccess: (next) => changed(projectId, next)
  })
}
