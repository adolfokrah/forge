import { useState } from 'react'
import type { ReviewRequest } from '@shared/models'
import { useCurrentModel } from '@renderer/queries/models'
import {
  openGitHubUrl,
  useReviewDraft,
  useGitHubReviews,
  useSendForReview
} from '@renderer/queries/github'

/** The "Send for review" form, the review it sent, and the project's earlier reviews. */
export function useReviewRequest(projectId: string): {
  title: string
  setTitle: (title: string) => void
  note: string
  setNote: (note: string) => void
  busy: boolean
  /** The AI is writing the title and note. */
  drafting: boolean
  error: string | null
  done: ReviewRequest | null
  list: ReviewRequest[]
  sendIt: () => Promise<void>
  openUrl: typeof openGitHubUrl
} {
  const [title, setTitle] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<ReviewRequest | null>(null)
  const list = useGitHubReviews(projectId, done?.number ?? null)

  // The AI writes the title and note from the changes; what the person types wins.
  const draft = useReviewDraft(projectId, useCurrentModel()?.id ?? null)
  const drafting = draft.isFetching
  const shownTitle = title ?? draft.data?.title ?? ''
  const shownNote = note ?? draft.data?.note ?? ''

  const review = useSendForReview(projectId)
  const sendIt = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      setDone(await review.mutateAsync({ title: shownTitle, note: shownNote }))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return {
    title: shownTitle,
    setTitle,
    note: shownNote,
    setNote,
    busy,
    drafting,
    error,
    done,
    list,
    sendIt,
    openUrl: openGitHubUrl
  }
}
