import { useEffect } from 'react'
import type { QueryClient, QueryKey } from '@tanstack/react-query'
import { useQueryClient } from '@tanstack/react-query'
import { setAgentUsage } from '@renderer/queries/usage'

// Main tells the renderer when things change; this turns each event into fresh queries, in
// one place instead of a listener per component. Mounted once (App).

/** Refreshes keys at most once per `ms`, for events that fire in bursts (files on disk). */
export function throttled(client: QueryClient, ms: number): (key: QueryKey) => void {
  const waiting = new Map<string, ReturnType<typeof setTimeout>>()
  return (key) => {
    const id = JSON.stringify(key)
    if (waiting.has(id)) return
    waiting.set(
      id,
      setTimeout(() => {
        waiting.delete(id)
        void client.invalidateQueries({ queryKey: key })
      }, ms)
    )
  }
}

/** Which queries an event makes stale. Kept pure so it's easy to test. */
export function keysFor(
  event:
    | { type: 'files'; projectId: string }
    | { type: 'history'; projectId: string }
    | { type: 'reply-done'; projectId: string }
    | { type: 'github-project'; projectId: string }
    | { type: 'hosting'; projectId: string }
): QueryKey[] {
  const id = event.projectId
  switch (event.type) {
    case 'files':
      return [['code', id]]
    case 'history':
      // A saved version can leave the live site behind.
      return [
        ['code', id],
        ['history', id],
        ['hosting', id]
      ]
    case 'reply-done':
      return [
        ['code', id],
        ['history', id],
        ['connectors', id],
        ['settings', id],
        ['pages', id]
      ]
    case 'github-project':
      return [['history', id]]
    case 'hosting':
      return [['hosting', id]]
  }
}

export function useQueryEvents(): void {
  const client = useQueryClient()
  useEffect(() => {
    const soon = throttled(client, 300)
    const now = (keys: QueryKey[]): void =>
      keys.forEach((queryKey) => void client.invalidateQueries({ queryKey }))
    const offs = [
      window.forge.usage.onChanged(({ usage }) => setAgentUsage(usage)),
      window.forge.files.onChanged(({ projectId }) =>
        keysFor({ type: 'files', projectId }).forEach(soon)
      ),
      window.forge.artifacts.onChanged(({ projectId }) => soon(['artifacts', projectId])),
      window.forge.history.onChanged(({ projectId }) =>
        now(keysFor({ type: 'history', projectId }))
      ),
      window.forge.github.onProjectChanged(({ projectId }) =>
        now(keysFor({ type: 'github-project', projectId }))
      ),
      window.forge.agents.onEvent(({ projectId, event }) => {
        if (event.type === 'done') now(keysFor({ type: 'reply-done', projectId }))
      })
    ]
    return () => offs.forEach((off) => off())
  }, [client])
}
