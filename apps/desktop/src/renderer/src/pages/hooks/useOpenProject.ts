import { useState } from 'react'
import type { Project } from '@shared/models'
import { rememberProject } from '@renderer/queries/projects'
import { useGitHubAccount } from '@renderer/queries/github'
import { useCurrentModel } from '@renderer/queries/models'
import { useProjects } from '@renderer/stores/projects'
import { useGitHub } from '@renderer/stores/github'
import { useUi } from '@renderer/stores/ui'
import { setUpProject } from '@renderer/features/github/setUpProject'

/** Opening projects from Home: a recent one, or one from GitHub (signing in first if needed). */
export function useOpenProject(): {
  openProject: (id: string) => void
  githubOpen: boolean
  openFromGitHub: () => void
  closeGitHub: () => void
  openedFromGitHub: (p: Project) => void
} {
  const [githubOpen, setGithubOpen] = useState(false)
  const { account } = useGitHubAccount()
  const startSignIn = useGitHub((s) => s.startSignIn)
  const open = useProjects((s) => s.open)
  const go = useUi((s) => s.go)
  const model = useCurrentModel()

  const openProject = (id: string): void => {
    open(id)
    go('project')
  }

  const openFromGitHub = (): void => (account ? setGithubOpen(true) : void startSignIn())

  const openedFromGitHub = (p: Project): void => {
    setGithubOpen(false)
    rememberProject(p)
    open(p.id)
    go('project')
    if (model) void setUpProject(p.id, model.id)
  }

  return {
    openProject,
    githubOpen,
    openFromGitHub,
    closeGitHub: () => setGithubOpen(false),
    openedFromGitHub
  }
}
