import { useState } from 'react'
import { useGitHubAccount } from '@renderer/queries/github'
import { useProjects } from '@renderer/stores/projects'
import { useGitHub } from '@renderer/stores/github'
import { useUi } from '@renderer/stores/ui'

/** Home's projects: open a recent one, or pick a GitHub repository to start from. */
export function useOpenProject(): {
  openProject: (id: string) => void
  githubOpen: boolean
  openFromGitHub: () => void
  closeGitHub: () => void
} {
  const [githubOpen, setGithubOpen] = useState(false)
  const { account } = useGitHubAccount()
  const startSignIn = useGitHub((s) => s.startSignIn)
  const open = useProjects((s) => s.open)
  const go = useUi((s) => s.go)

  const openProject = (id: string): void => {
    open(id)
    go('project')
  }

  const openFromGitHub = (): void => (account ? setGithubOpen(true) : void startSignIn())

  return {
    openProject,
    githubOpen,
    openFromGitHub,
    closeGitHub: () => setGithubOpen(false)
  }
}
