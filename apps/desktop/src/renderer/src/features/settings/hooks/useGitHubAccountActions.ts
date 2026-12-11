import type { GitHubAccount } from '@shared/models'
import { useGitHubAccount, useGitHubSignOut } from '@renderer/queries/github'
import { useGitHub } from '@renderer/stores/github'

/** The GitHub account Forge uses: who it is, signing in, switching and signing out. */
export function useGitHubAccountActions(): {
  account: GitHubAccount | null
  startSignIn: () => Promise<void>
  switchAccount: () => void
  signOut: () => void
} {
  const { account } = useGitHubAccount()
  const signOut = useGitHubSignOut()
  const startSignIn = useGitHub((s) => s.startSignIn)
  return {
    account,
    startSignIn,
    switchAccount: () => void signOut.mutateAsync().then(() => startSignIn()),
    signOut: () => signOut.mutate()
  }
}
