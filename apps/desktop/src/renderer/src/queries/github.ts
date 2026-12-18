import {
  useMutation,
  useQuery,
  type UseMutationResult,
  type UseQueryResult
} from '@tanstack/react-query'
import type {
  GitHubAccount,
  GitHubOwner,
  GitHubRepo,
  GitHubSync,
  ReviewRequest,
  UploadMode
} from '@shared/models'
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

/** Signs out of GitHub and forgets every project's sync state. */
export function useGitHubSignOut(): UseMutationResult<unknown, Error, void> {
  return useMutation({
    mutationFn: async (): Promise<unknown> => window.forge.github.signOut(),
    onSuccess: () => {
      queryClient.setQueryData(githubAccountKey, null)
      queryClient.removeQueries({ queryKey: ['github', 'status'] })
    }
  })
}

/** Saves a project to a new GitHub repository. */
export function usePublishToGitHub(
  projectId: string
): UseMutationResult<GitHubSync, Error, { owner: string; name: string; private: boolean }> {
  return useMutation({
    mutationFn: (opts: { owner: string; name: string; private: boolean }) =>
      unwrap(window.forge.github.publish(projectId, opts)),
    onSuccess: () => refreshGitHubStatus(projectId)
  })
}

/** Sends the project's changes for review (opens or adds to a pull request). */
/** The AI's suggested title and note for sending the project's changes for review. */
export function useReviewDraft(
  projectId: string,
  modelId: string | null
): UseQueryResult<{ title: string; note: string }> {
  return useQuery({
    queryKey: ['github', 'review-draft', projectId, modelId],
    queryFn: () => unwrap(window.forge.github.reviewDraft(projectId, modelId ?? '')),
    enabled: !!modelId,
    // Once per dialog: never again on window focus or reconnect.
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false
  })
}

export function useSendForReview(
  projectId: string
): UseMutationResult<ReviewRequest, Error, { title: string; note: string }> {
  return useMutation({
    mutationFn: (opts: { title: string; note: string }) =>
      unwrap(window.forge.github.review(projectId, opts)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['github', 'reviews', projectId] })
      return refreshGitHubStatus(projectId)
    }
  })
}

/** The person and organizations a new repository can be created under. */
export function useGitHubOwners(): UseQueryResult<GitHubOwner[]> {
  return useQuery({
    queryKey: ['github', 'owners'],
    queryFn: () => unwrap(window.forge.github.owners())
  })
}

const NO_REVIEWS: ReviewRequest[] = []

/** A project's reviews on GitHub; `latest` (a just-sent review's number) asks again. */
export function useGitHubReviews(projectId: string, latest: number | null): ReviewRequest[] {
  return (
    useQuery({
      queryKey: ['github', 'reviews', projectId, latest],
      queryFn: () => unwrap(window.forge.github.reviews(projectId))
    }).data ?? NO_REVIEWS
  )
}

/** The repositories Forge Desktop may use. */
export function useGitHubRepos(): UseQueryResult<GitHubRepo[]> {
  return useQuery({
    queryKey: ['github', 'repos'],
    queryFn: () => unwrap(window.forge.github.repos())
  })
}

type GitHub = Window['forge']['github']

/** Opens a GitHub page (a repository, a review, the sign-in page) in the browser. */
export function openGitHubUrl(url: string): ReturnType<GitHub['openUrl']> {
  return window.forge.github.openUrl(url)
}

/** Gets GitHub's updates for a project; with `upload`, also sends ours. */
export function syncWithGitHub(projectId: string, upload: boolean): ReturnType<GitHub['sync']> {
  return window.forge.github.sync(projectId, upload)
}

/** Sets where a project's uploads go: straight to the branch, or through a review. */
export function setUploadMode(projectId: string, mode: UploadMode): ReturnType<GitHub['setMode']> {
  return window.forge.github.setMode(projectId, mode)
}

/** Turns "Upload automatically" on or off for a project. */
export function setAutoUpload(projectId: string, on: boolean): ReturnType<GitHub['setAuto']> {
  return window.forge.github.setAuto(projectId, on)
}

/** Settles a conflict by keeping this version. */
export function keepMyVersion(projectId: string): ReturnType<GitHub['keepMine']> {
  return window.forge.github.keepMine(projectId)
}

/** Starts letting the AI combine both sides of a conflict; gives the prompt for it. */
export function startAiMerge(projectId: string): ReturnType<GitHub['aiMerge']> {
  return window.forge.github.aiMerge(projectId)
}

/** Finishes the merge after the AI's reply. */
export function finishMerge(projectId: string): ReturnType<GitHub['finishMerge']> {
  return window.forge.github.finishMerge(projectId)
}

/** Copies a GitHub repository to this computer as a new project. */
export function cloneRepo(fullName: string): ReturnType<GitHub['clone']> {
  return window.forge.github.clone(fullName)
}

/** Opens GitHub's page for choosing which repositories Forge Desktop may use. */
export function openInstall(): ReturnType<GitHub['openInstall']> {
  return window.forge.github.openInstall()
}
