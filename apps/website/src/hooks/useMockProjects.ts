import { useState } from 'react'
import { MOCK_PROJECTS } from '../content/app-mock-pages'

export type ProjectSort = 'recent' | 'name'

/** The hero's Projects page: search by name and order by last active or name. */
export function useMockProjects() {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<ProjectSort>('recent')

  const q = query.trim().toLowerCase()
  const found = MOCK_PROJECTS.filter((p) => !q || p.name.toLowerCase().includes(q))
  const list = sort === 'name' ? [...found].sort((a, b) => a.name.localeCompare(b.name)) : found

  return { query, setQuery, sort, setSort, list }
}
