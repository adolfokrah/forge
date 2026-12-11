import { useEffect, useState } from 'react'

/** A search box's text and the search actually run, once the person pauses typing. */
export function useSearch(): {
  search: string
  setSearch: (text: string) => void
  query: string
  setQuery: (text: string) => void
} {
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  // Search as the person types, once they pause (Enter still searches right away).
  useEffect(() => {
    if (search === query) return
    const t = setTimeout(() => setQuery(search), 250)
    return () => clearTimeout(t)
  }, [search, query])
  return { search, setSearch, query, setQuery }
}
