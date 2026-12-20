import { useCallback, useState } from 'react'
import { readSearch, type Search } from '../lib/install-search'

/** The install page's address as state; `replace` swaps it without reloading the page. */
export function useInstallSearch(): {
  search: Search
  replace: (next: Search) => void
} {
  const [search, setSearch] = useState<Search>(() => readSearch(location.search))
  const replace = useCallback((next: Search) => {
    const params = new URLSearchParams()
    if (next.os) params.set('os', next.os)
    if (next.file) params.set('file', next.file)
    if (next.download) params.set('download', '1')
    const query = params.toString()
    history.replaceState(history.state, '', `/install${query ? `?${query}` : ''}`)
    setSearch(next)
  }, [])
  return { search, replace }
}
