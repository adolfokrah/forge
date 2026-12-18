import { useEffect } from 'react'
import { useQueryClient, type QueryKey } from '@tanstack/react-query'
import { setAgentUsage } from '@renderer/queries/usage'
import { keysFor, throttled } from '@renderer/lib/query-events'

// Main tells the renderer when things change; this turns each event into fresh queries, in
// one place instead of a listener per component. Mounted once (App).

/** Refreshes the queries each of main's change events makes stale. */
export function useQueryEvents(): void {
  const client = useQueryClient()
  useEffect(() => {
    const soon = throttled(client, 300)
    const now = (keys: QueryKey[]): void =>
      keys.forEach((queryKey) => void client.invalidateQueries({ queryKey }))
    const offs = [
      window.forge.usage.onChanged(({ agent, usage }) => setAgentUsage(agent, usage)),
      window.forge.files.onChanged(({ projectId }) =>
        keysFor({ type: 'files', projectId }).forEach(soon)
      ),
      // The board, and the frames' versions: a reply's versions are saved once it ends.
      window.forge.artifacts.onChanged(({ projectId }) => {
        soon(['artifacts', projectId])
        soon(['artifact-versions', projectId])
      }),
      window.forge.history.onChanged(({ projectId }) =>
        now(keysFor({ type: 'history', projectId }))
      ),
      window.forge.github.onProjectChanged(({ projectId }) =>
        now(keysFor({ type: 'github-project', projectId }))
      ),
      // The AI published, unpublished or changed a domain: the Publish panel looks again.
      window.forge.hosting.onChanged(({ projectId }) => now([['hosting', projectId]])),
      // The mobile app (or another process) started or stopped: what the project runs changed.
      window.forge.preview.onProcesses(({ projectId }) => soon(['project-apps', projectId])),
      window.forge.agents.onEvent(({ projectId, event }) => {
        if (event.type === 'done') now(keysFor({ type: 'reply-done', projectId }))
      })
    ]
    return () => offs.forEach((off) => off())
  }, [client])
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
