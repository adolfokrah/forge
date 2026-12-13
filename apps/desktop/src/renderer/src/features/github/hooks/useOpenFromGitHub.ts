import { useState } from 'react'
import type { GitHubRepo } from '@shared/models'
import { openInstall, useGitHubRepos } from '@renderer/queries/github'

/** Choosing a repository to start a project from: the list, the search, and the pick. */
export function useOpenFromGitHub(): {
  repos: GitHubRepo[] | null
  shown: GitHubRepo[]
  query: string
  setQuery: (query: string) => void
  picked: string | null
  setPicked: (fullName: string) => void
  error: string | null
  chooseRepos: () => void
} {
  const reposQ = useGitHubRepos()
  const repos: GitHubRepo[] | null = reposQ.data ?? null
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const error = reposQ.error?.message ?? null
  const load = (): void => void reposQ.refetch()

  const shown = (repos ?? []).filter((r) => r.fullName.toLowerCase().includes(query.toLowerCase()))

  const chooseRepos = (): void => void openInstall().then(() => setTimeout(load, 4000))

  return { repos, shown, query, setQuery, picked, setPicked, error, chooseRepos }
}
