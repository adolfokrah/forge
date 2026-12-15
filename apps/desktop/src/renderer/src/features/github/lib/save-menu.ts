import type { ConnectedSync } from '../types'
import { changes } from './sync-text'

/** Versions waiting to go to GitHub: those not in the open review, or not on the branch. */
export function pendingCount(s: ConnectedSync): number {
  return s.mode === 'review' && s.review ? s.review.pending : s.ahead
}

/** Where uploads go, in a few words ("main", "Through a review"). */
export function destination(s: ConnectedSync): string {
  return s.mode === 'review' ? 'Through a review' : s.branch
}

/** The Save menu's status box: how things stand with GitHub. */
export function saveStatus(s: ConnectedSync): { title: string; detail: string | null } {
  const pending = pendingCount(s)
  const detail = s.review ? `Review #${s.review.number} waits for a teammate's approval.` : null
  if (pending > 0) return { title: `${changes(pending)} not saved yet`, detail }
  if (s.behind > 0) return { title: 'GitHub has newer changes', detail }
  return { title: 'Everything is saved on GitHub', detail }
}

/** The Save menu's main row: what sending does in this mode. */
export function sendAction(s: ConnectedSync): { title: string; description: string } {
  const pending = pendingCount(s)
  if (s.mode === 'review')
    return {
      title: s.review ? `Add to review #${s.review.number}` : 'Send for review',
      description: pending ? `Sends your ${changes(pending)} for review` : 'Nothing new to send.'
    }
  return {
    title: 'Save to GitHub',
    description: pending ? `Sends your ${changes(pending)} to ${s.branch}` : 'Nothing new to send.'
  }
}
