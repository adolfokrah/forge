import type { Dispatch, SetStateAction } from 'react'
import type { UploadMode } from '@shared/models'
import { refreshGitHubStatus, setAutoUpload, setUploadMode } from '@renderer/queries/github'
import type { ConnectedSync, GitHubMenuKind } from '../types'
import { useAskAi } from './useAskAi'

/**
 * The Save menu's GitHub actions. Each one asks the AI in the chat: it does the git work
 * (the forge-github skill) and uses Forge's tools for the steps that reach GitHub.
 */
export function useGitHubSyncActions(
  projectId: string,
  s: ConnectedSync,
  { setMenu }: { setMenu: Dispatch<SetStateAction<GitHubMenuKind | null>> }
): {
  refresh: (id: string) => Promise<void>
  getUpdates: () => void
  upload: (mode?: UploadMode) => void
  review: () => void
  choose: (mode: 'direct' | 'review', thenUpload: boolean) => Promise<void>
  setAuto: (on: boolean) => Promise<void>
} {
  const ask = useAskAi(projectId)
  const refresh = (id: string): Promise<void> => refreshGitHubStatus(id)

  const getUpdates = (): void => ask('/forge-github Get the latest changes from GitHub.')
  const review = (): void => ask('/forge-github Ask for a review of my changes on GitHub.')
  const upload = (mode = s.mode): void => {
    if (mode === 'direct') return ask('/forge-github Save my changes to GitHub.')
    if (s.review)
      return ask(`/forge-github Add my new changes to review #${s.review.number} on GitHub.`)
    return review()
  }

  const choose = async (mode: 'direct' | 'review', thenUpload: boolean): Promise<void> => {
    setMenu(null)
    await setUploadMode(projectId, mode)
    await refresh(projectId)
    if (thenUpload) upload(mode)
  }

  const setAuto = async (on: boolean): Promise<void> => {
    await setAutoUpload(projectId, on)
    await refresh(projectId)
  }

  return { refresh, getUpdates, upload, review, choose, setAuto }
}
