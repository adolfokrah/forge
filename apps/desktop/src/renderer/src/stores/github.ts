import { create } from 'zustand'
import { queryClient } from '@renderer/lib/query'
import { githubAccountKey, refreshGitHubStatus } from '@renderer/queries/github'

interface DeviceCode {
  userCode: string
  verificationUri: string
}

// The sign-in code dialog. The account and each project's sync state are queries
// (queries/github.ts).
interface GitHubState {
  /** Showing the sign-in code dialog. */
  signIn: DeviceCode | null
  signInError: string | null
  startSignIn: () => Promise<void>
  cancelSignIn: () => void
}

export const useGitHub = create<GitHubState>((set) => ({
  signIn: null,
  signInError: null,
  startSignIn: async () => {
    set({ signInError: null })
    const res = await window.forge.github.signIn()
    if (res.success) set({ signIn: res.data })
    else set({ signInError: res.error.message })
  },
  cancelSignIn: () => {
    void window.forge.github.cancelSignIn()
    set({ signIn: null })
  }
}))

export function subscribeGitHub(): () => void {
  const offs = [
    window.forge.github.onChanged(({ account }) => {
      queryClient.setQueryData(githubAccountKey, account)
      if (!account) queryClient.removeQueries({ queryKey: ['github', 'status'] })
      // Hosting uses the GitHub sign-in, so sites and plan may look different now.
      void queryClient.invalidateQueries({ queryKey: ['hosting'] })
      useGitHub.setState({ signIn: null })
    }),
    window.forge.github.onSignInFailed(({ message }) =>
      useGitHub.setState({ signIn: null, signInError: message })
    ),
    window.forge.github.onProjectChanged(({ projectId }) => void refreshGitHubStatus(projectId))
  ]
  return () => offs.forEach((off) => off())
}
