import type { QueryClient, QueryKey } from '@tanstack/react-query'

// Which queries each of main's change events makes stale (used by queries/events.ts).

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
        ['pages', id],
        ['artifacts', id]
      ]
    case 'github-project':
      return [['history', id]]
    case 'hosting':
      return [['hosting', id]]
  }
}
