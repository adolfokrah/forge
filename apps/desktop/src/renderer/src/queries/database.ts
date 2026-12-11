import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { DbRows, DbStatus, DbTable } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

// Cached per project, so coming back to the tab shows the last tables and rows at once
// while they refresh. They refresh after each AI reply too (useNeonRefresh).

/** Whether the project has a Neon database yet. */
export function useDbStatus(projectId: string): UseQueryResult<DbStatus> {
  return useQuery({
    queryKey: ['neon', 'db', projectId, 'status'],
    queryFn: () => unwrap(window.forge.db.status(projectId))
  })
}

/** The database's tables, once it's ready. */
export function useDbTables(
  projectId: string,
  status: DbStatus | undefined
): UseQueryResult<DbTable[]> {
  return useQuery({
    queryKey: ['neon', 'db', projectId, 'tables'],
    queryFn: () => unwrap(window.forge.db.tables(projectId)),
    enabled: status?.state === 'ready'
  })
}

/** One page of a table's rows matching the search. */
export function useDbRows(
  projectId: string,
  picked: DbTable | null,
  page: number,
  query: string
): UseQueryResult<DbRows> {
  return useQuery({
    queryKey: ['neon', 'db', projectId, 'rows', picked?.schema, picked?.name, page, query],
    queryFn: () =>
      unwrap(
        window.forge.db.rows(projectId, picked!.schema, picked!.name, { page, search: query })
      ),
    enabled: !!picked,
    // Paging and searching keep the last rows on screen until the new ones arrive.
    placeholderData: keepPreviousData
  })
}
