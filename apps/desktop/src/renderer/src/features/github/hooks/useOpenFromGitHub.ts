import { useState } from 'react'
import type { GitHubRepo, Project } from '@shared/models'
import { cloneRepo, openInstall, useGitHubRepos } from '@renderer/queries/github'

/** Picking a repository to open: the list, the search, the pick, and copying it here. */
export function useOpenFromGitHub(onOpened: (p: Project) => void): {
  repos: GitHubRepo[] | null
  shown: GitHubRepo[]
  query: string
  setQuery: (query: string) => void
  picked: string | null
  setPicked: (fullName: string) => void
  busy: boolean
  error: string | null
  open: () => Promise<void>
  chooseRepos: () => void
} {
  const reposQ = useGitHubRepos()
  const repos: GitHubRepo[] | null = reposQ.data ?? null
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setError] = useState<string | null>(null)
  const error = actionError ?? reposQ.error?.message ?? null
  const load = (): void => void reposQ.refetch()

  const shown = (repos ?? []).filter((r) => r.fullName.toLowerCase().includes(query.toLowerCase()))

  const open = async (): Promise<void> => {
    if (!picked) return
    setBusy(true)
    setError(null)
    const res = await cloneRepo(picked)
    setBusy(false)
    if (res.success) onOpened(res.data)
    else setError(res.error.message)
  }

  const chooseRepos = (): void => void openInstall().then(() => setTimeout(load, 4000))

  return { repos, shown, query, setQuery, picked, setPicked, busy, error, open, chooseRepos }
}
