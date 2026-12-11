import type { GitHubAccount, GitHubSync } from '@shared/models'
import { useGitHub } from '@renderer/stores/github'
import { openGitHubUrl, useGitHubAccount, useGitHubStatus } from '@renderer/queries/github'

/** The GitHub account, a project's sync state, signing in, and opening GitHub pages. */
export function useGitHubProject(projectId: string): {
  account: GitHubAccount | null
  status: GitHubSync | undefined
  startSignIn: () => Promise<void>
  openUrl: typeof openGitHubUrl
} {
  const { account } = useGitHubAccount()
  const { status } = useGitHubStatus(projectId)
  const startSignIn = useGitHub((st) => st.startSignIn)
  return { account, status, startSignIn, openUrl: openGitHubUrl }
}
