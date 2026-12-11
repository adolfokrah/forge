import { useState } from 'react'
import type { GitHubOwner } from '@shared/models'
import { useProject } from '@renderer/queries/projects'
import { useGitHubOwners, usePublishToGitHub } from '@renderer/queries/github'
import { useAppSettings } from '@renderer/queries/settings'
import { repoName } from '../lib/repo-name'

/** The "Save to GitHub" form: owner, repository name, who can see it, and saving. */
export function useGitHubPublish(
  projectId: string,
  onClose: () => void
): {
  owners: GitHubOwner[]
  owner: string
  setOwner: (login: string) => void
  name: string
  setName: (name: string) => void
  isPrivate: boolean
  setPrivate: (isPrivate: boolean) => void
  busy: boolean
  error: string | null
  save: () => Promise<void>
} {
  const project = useProject(projectId)
  const ownersQ = useGitHubOwners()
  const owners: GitHubOwner[] = ownersQ.data ?? []
  // The person's pick, else the first account or organisation.
  const [picked, setOwner] = useState('')
  const owner = picked || owners[0]?.login || ''
  const [name, setName] = useState(() => repoName(project?.name ?? 'my-site'))
  // Settings > Accounts picks which one comes first.
  const { newReposPrivate } = useAppSettings()
  const [isPrivate, setPrivate] = useState(newReposPrivate)
  const [busy, setBusy] = useState(false)
  const [saveError, setError] = useState<string | null>(null)
  const error = saveError ?? ownersQ.error?.message ?? null

  const publish = usePublishToGitHub(projectId)
  const save = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await publish.mutateAsync({ owner, name, private: isPrivate })
      onClose()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return { owners, owner, setOwner, name, setName, isPrivate, setPrivate, busy, error, save }
}
