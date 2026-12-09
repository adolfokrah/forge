import { create } from 'zustand'
import type { GitHubAccount, GitHubSync } from '@shared/models'

interface DeviceCode {
  userCode: string
  verificationUri: string
}

interface GitHubState {
  account: GitHubAccount | null
  checked: boolean
  /** Showing the sign-in code dialog. */
  signIn: DeviceCode | null
  signInError: string | null
  status: Record<string, GitHubSync>
  loadAccount: () => Promise<void>
  startSignIn: () => Promise<void>
  cancelSignIn: () => void
  signOut: () => Promise<void>
  refresh: (projectId: string) => Promise<void>
}

export const useGitHub = create<GitHubState>((set, get) => ({
  account: null,
  checked: false,
  signIn: null,
  signInError: null,
  status: {},
  loadAccount: async () => {
    const res = await window.forge.github.account()
    set({ account: res.success ? res.data : null, checked: true })
  },
  startSignIn: async () => {
    set({ signInError: null })
    const res = await window.forge.github.signIn()
    if (res.success) set({ signIn: res.data })
    else set({ signInError: res.error.message })
  },
  cancelSignIn: () => {
    void window.forge.github.cancelSignIn()
    set({ signIn: null })
  },
  signOut: async () => {
    await window.forge.github.signOut()
    set({ account: null, status: {} })
  },
  refresh: async (projectId) => {
    if (!get().account) return
    const res = await window.forge.github.status(projectId)
    if (res.success) set((s) => ({ status: { ...s.status, [projectId]: res.data } }))
  }
}))

export function subscribeGitHub(): () => void {
  const offs = [
    window.forge.github.onChanged(({ account }) => useGitHub.setState({ account, signIn: null })),
    window.forge.github.onSignInFailed(({ message }) =>
      useGitHub.setState({ signIn: null, signInError: message })
    ),
    window.forge.github.onProjectChanged(
      ({ projectId }) => void useGitHub.getState().refresh(projectId)
    )
  ]
  return () => offs.forEach((off) => off())
}
