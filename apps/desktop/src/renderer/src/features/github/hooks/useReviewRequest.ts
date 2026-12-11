import { useState } from 'react'
import type { ReviewRequest } from '@shared/models'
import { openGitHubUrl, useGitHubReviews, useSendForReview } from '@renderer/queries/github'

/** The "Send for review" form, the review it sent, and the project's earlier reviews. */
export function useReviewRequest(projectId: string): {
  title: string
  setTitle: (title: string) => void
  note: string
  setNote: (note: string) => void
  busy: boolean
  error: string | null
  done: ReviewRequest | null
  list: ReviewRequest[]
  sendIt: () => Promise<void>
  openUrl: typeof openGitHubUrl
} {
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<ReviewRequest | null>(null)
  const list = useGitHubReviews(projectId, done?.number ?? null)

  const review = useSendForReview(projectId)
  const sendIt = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      setDone(await review.mutateAsync({ title, note }))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return { title, setTitle, note, setNote, busy, error, done, list, sendIt, openUrl: openGitHubUrl }
}
