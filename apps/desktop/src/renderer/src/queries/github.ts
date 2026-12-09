import { useMutation, useQuery, type UseMutationResult } from '@tanstack/react-query'
import type { GitHubAccount, GitHubSync } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

// The GitHub account and each project's sync state. The sign-in code dialog is client state
// in stores/github.ts.

export const githubAccountKey = ['github', 'account'] as const
export const githubStatusKey = (projectId: string) => ['github', 'status', projectId] as const

/** The connected GitHub account, null when not connected. */
export function useGitHubAccount(): { account: GitHubAccount | null; checked: boolean } {
  const q = useQuery({
    queryKey: githubAccountKey,
    queryFn: async (): Promise<GitHubAccount | null> => {
      const res = await window.forge.github.account()
      return res.success ? res.data : null
    },
    staleTime: Infinity
  })
  return { account: q.data ?? null, checked: q.isFetched }
}

/** A project's GitHub sync state (only when an account is connected). */
export function useGitHubStatus(projectId: string): {
  status: GitHubSync | undefined
  refresh: () => Promise<void>
} {
  const { account } = useGitHubAccount()
  const q = useQuery({
    queryKey: githubStatusKey(projectId),
    queryFn: () => unwrap(window.forge.github.status(projectId)),
    enabled: !!account,
    // GitHub changes outside Forge too; look again every minute.
    refetchInterval: 60_000
  })
  return {
    status: account ? q.data : undefined,
    refresh: async () => {
      if (account) await queryClient.invalidateQueries({ queryKey: githubStatusKey(projectId) })
    }
  }
}

/** Looks at a project's GitHub state again (after a save, sync or review). */
export function refreshGitHubStatus(projectId: string): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: githubStatusKey(projectId) })
}

export function useGitHubSignOut(): UseMutationResult<unknown, Error, void> {
  return useMutation({
    mutationFn: async (): Promise<unknown> => window.forge.github.signOut(),
    onSuccess: () => {
      queryClient.setQueryData(githubAccountKey, null)
      queryClient.removeQueries({ queryKey: ['github', 'status'] })
    }
  })
}
