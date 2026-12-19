import { useState } from 'react'

export type SaveMode = 'direct' | 'review'

/** The hero's Save menu: versions waiting to go, newer ones on GitHub, and where changes go. */
export function useMockSave() {
  const [pending, setPending] = useState(3)
  const [behind, setBehind] = useState(1)
  const [mode, setMode] = useState<SaveMode>('direct')
  const [auto, setAuto] = useState(false)
  const [review, setReview] = useState<number | null>(null)

  const changes = (n: number) => `${n} change${n === 1 ? '' : 's'}`
  const status =
    pending > 0
      ? `${changes(pending)} not saved yet`
      : behind > 0
        ? 'GitHub has newer changes'
        : 'Everything is saved on GitHub'
  const send =
    mode === 'review'
      ? {
          title: review ? `Add to review #${review}` : 'Send for review',
          description: pending ? `Sends your ${changes(pending)} for review` : 'Nothing new to send.'
        }
      : { title: 'Save to GitHub', description: pending ? `Sends your ${changes(pending)} to main` : 'Nothing new to send.' }

  return {
    pending,
    behind,
    mode,
    auto,
    status,
    detail: review ? `Review #${review} waits for a teammate's approval.` : null,
    send,
    destination: mode === 'review' ? 'Through a review' : 'main',
    upload: () => {
      setPending(0)
      if (mode === 'review') setReview((r) => r ?? 12)
    },
    getLatest: () => setBehind(0),
    setMode,
    toggleAuto: () => setAuto((a) => !a)
  }
}
