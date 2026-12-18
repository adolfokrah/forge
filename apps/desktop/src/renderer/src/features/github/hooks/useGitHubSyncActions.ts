import type { Dispatch, SetStateAction } from 'react'
import type { UploadMode } from '@shared/models'
import {
  refreshGitHubStatus,
  setAutoUpload,
  setUploadMode,
  syncWithGitHub,
  useSendForReview
} from '@renderer/queries/github'
import { SECRET_UPLOAD_BLOCKED } from '@shared/constants'
import { useAskForgeToFix } from '@renderer/hooks/useAskForgeToFix'
import { changes, updates } from '../lib/sync-text'
import { useAiMerge } from './useAiMerge'
import type { ConnectedSync, GitHubBarState, GitHubMenuKind } from '../types'

/** Getting GitHub's updates and uploading ours, for a project with a GitHub copy. */
export function useGitHubSyncActions(
  projectId: string,
  s: ConnectedSync,
  {
    setBusy,
    setDialog,
    flash,
    setMenu
  }: Pick<GitHubBarState, 'setBusy' | 'setDialog' | 'flash'> & {
    setMenu: Dispatch<SetStateAction<GitHubMenuKind | null>>
  }
): {
  refresh: (id: string) => Promise<void>
  getUpdates: () => Promise<void>
  upload: (mode?: UploadMode) => Promise<void> | void
  choose: (mode: 'direct' | 'review', thenUpload: boolean) => Promise<void>
  setAuto: (on: boolean) => Promise<void>
} {
  const review = useSendForReview(projectId)
  const { askToFix } = useAskForgeToFix(projectId)
  const { mergeWithAi } = useAiMerge(projectId, flash, () => refreshGitHubStatus(projectId))
  /** Shows an upload's error; a secret in the code goes straight to the AI to move it. */
  const failed = (message: string): void => {
    if (!message.startsWith(SECRET_UPLOAD_BLOCKED)) return flash(message)
    askToFix(`${message} Move it into Secrets & keys (.env.local) and use it from there.`)
    flash('A file holds a password or key. Forge is moving it out of the code; upload again after.')
  }
  const refresh = (id: string): Promise<void> => refreshGitHubStatus(id)

  const run = async (fn: () => Promise<void>): Promise<void> => {
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
      await refresh(projectId)
    }
  }

  /** Gets GitHub's updates; in "straight to main" mode, also uploads ours. */
  const getUpdates = (): Promise<void> =>
    run(async () => {
      const res = await syncWithGitHub(projectId, s.mode === 'direct')
      if (!res.success) return failed(res.error.message)
      // A clash with GitHub goes to the AI, which merges it with git in the chat.
      if (!res.data.ok) return mergeWithAi(res.data.files)
      const { pushed, pulled } = res.data
      flash(
        [pulled && `Got ${updates(pulled)}`, pushed && `uploaded ${changes(pushed)}`]
          .filter(Boolean)
          .join(', ') || 'Already up to date'
      )
    })

  const upload = (mode = s.mode): Promise<void> | void => {
    if (mode === 'direct') return getUpdates()
    if (!s.review) return setDialog('review')
    return run(async () => {
      const added = await review
        .mutateAsync({ title: s.review!.title, note: '' })
        .catch((e: Error) => (failed(e.message), null))
      if (added) flash(`Added to review #${added.number}`)
    })
  }

  const choose = async (mode: 'direct' | 'review', thenUpload: boolean): Promise<void> => {
    setMenu(null)
    await setUploadMode(projectId, mode)
    await refresh(projectId)
    if (thenUpload) await upload(mode)
  }

  const setAuto = async (on: boolean): Promise<void> => {
    await setAutoUpload(projectId, on)
    await refresh(projectId)
  }

  return { refresh, getUpdates, upload, choose, setAuto }
}
