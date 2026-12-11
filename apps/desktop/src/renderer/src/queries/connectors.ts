import { useMutation, useQuery, type UseMutationResult } from '@tanstack/react-query'
import type { ConnectorInfo } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

export const connectorsKey = (projectId: string) => ['connectors', projectId] as const

/** The project's connectors (added or not), refreshed when one is added, removed or set up. */
export function useConnectorList(projectId: string): ConnectorInfo[] | null {
  return useConnectorListState(projectId).list
}

/** The project's connectors, with the error when they couldn't be read. */
export function useConnectorListState(projectId: string): {
  list: ConnectorInfo[] | null
  error: string | null
} {
  const q = useQuery({
    queryKey: connectorsKey(projectId),
    queryFn: () => unwrap(window.forge.connectors.list(projectId))
  })
  return { list: q.data ?? null, error: q.error?.message ?? null }
}

/** Looks at connectors again after one is added, removed or set up. */
export function refreshConnectors(projectId?: string): Promise<void> {
  return queryClient.invalidateQueries({
    queryKey: projectId ? connectorsKey(projectId) : ['connectors']
  })
}

/** Shows a changed list right away, then lets every view look again. */
export function showConnectorList(projectId: string, next?: ConnectorInfo[] | null): void {
  if (next) queryClient.setQueryData(connectorsKey(projectId), next)
  void refreshConnectors(projectId)
}

/** Opens a connector's link (its site, a key page) in the browser. */
export function openConnectorLink(
  id: string,
  url: string
): ReturnType<typeof window.forge.connectors.openLink> {
  return window.forge.connectors.openLink(id, url)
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
    onSuccess: (next) => showConnectorList(projectId, next)
  })
}

/** Saves a connector's account key (null removes it). Keys live in the Keychain. */
export function useConnectorAccount(
  projectId: string
): UseMutationResult<null, Error, { id: string; token: string | null }> {
  return useMutation({
    mutationFn: ({ id, token }: { id: string; token: string | null }) =>
      unwrap(window.forge.connectors.setAccount(id, token)),
    onSuccess: () => showConnectorList(projectId, null)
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
    onSuccess: () => showConnectorList(projectId, null)
  })
}

/** After signing in, asks the service for the site's own key (Resend: sending-only). */
export function useMakeSiteKey(
  projectId: string
): UseMutationResult<ConnectorInfo[], Error, string> {
  return useMutation({
    mutationFn: (id: string) => unwrap(window.forge.connectors.makeSiteKey(projectId, id)),
    onSuccess: (next) => showConnectorList(projectId, next)
  })
}

/** Saves a connector's secrets into the project's .env.local. */
export function useConnectorSecrets(
  projectId: string
): UseMutationResult<ConnectorInfo[], Error, { id: string; values: Record<string, string> }> {
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: Record<string, string> }) =>
      unwrap(window.forge.connectors.setSecrets(projectId, id, values)),
    onSuccess: (next) => showConnectorList(projectId, next)
  })
}
