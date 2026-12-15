import { useState } from 'react'
import { useGitHubAccount } from '@renderer/queries/github'
import { useGitHub } from '@renderer/stores/github'

/** Home's "start from a GitHub repository": sign in first if needed, then pick one. */
export function useOpenProject(): {
  githubOpen: boolean
  openFromGitHub: () => void
  closeGitHub: () => void
} {
  const [githubOpen, setGithubOpen] = useState(false)
  const { account } = useGitHubAccount()
  const startSignIn = useGitHub((s) => s.startSignIn)
  const openFromGitHub = (): void => (account ? setGithubOpen(true) : void startSignIn())

  return {
    githubOpen,
    openFromGitHub,
    closeGitHub: () => setGithubOpen(false)
  }
}
