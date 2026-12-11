import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { DbRows, DbStatus, DbTable } from '@shared/models'
import { useDbRows, useDbStatus, useDbTables } from '@renderer/queries/database'

/** The project's Neon tables, the picked one, its page of rows and the search over them. */
export function useDatabase(projectId: string): {
  status: DbStatus | undefined
  tables: DbTable[] | undefined
  picked: DbTable | null
  setChosen: (table: { schema: string; name: string }) => void
  page: number
  setPage: (page: number) => void
  search: string
  setSearch: (text: string) => void
  query: string
  setQuery: (text: string) => void
  data: DbRows | undefined
  error: string | null
  refresh: () => void
} {
  const client = useQueryClient()
  const [chosen, setChosen] = useState<{ schema: string; name: string } | null>(null)
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  // Search as the person types, once they pause (Enter still searches right away).
  useEffect(() => {
    if (search === query) return
    const t = setTimeout(() => {
      setPage(0)
      setQuery(search)
    }, 250)
    return () => clearTimeout(t)
  }, [search, query])

  // Cached per project, so coming back to the tab shows the last tables and rows at once
  // while they refresh. They refresh after each AI reply too (useNeonRefresh).
  const statusQ = useDbStatus(projectId)
  const status: DbStatus | undefined = statusQ.data
  const tablesQ = useDbTables(projectId, status)
  const tables: DbTable[] | undefined = tablesQ.data
  const picked =
    tables?.find((t) => t.schema === chosen?.schema && t.name === chosen?.name) ??
    tables?.[0] ??
    null
  const rowsQ = useDbRows(projectId, picked, page, query)
  const data: DbRows | undefined = rowsQ.data
  const error = (statusQ.error ?? tablesQ.error ?? rowsQ.error)?.message ?? null

  return {
    status,
    tables,
    picked,
    setChosen,
    page,
    setPage,
    search,
    setSearch,
    query,
    setQuery,
    data,
    error,
    refresh: () => void client.invalidateQueries({ queryKey: ['neon', 'db', projectId] })
  }
}
