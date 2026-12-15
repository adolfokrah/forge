import type { ReviewRequest } from '@shared/models'

const STATE: Record<ReviewRequest['state'], string> = {
  open: 'Open',
  merged: 'Merged',
  closed: 'Closed'
}

/** An earlier review's state, for its row ("Merged"). */
export function reviewStateLabel(state: ReviewRequest['state']): string {
  return STATE[state]
}
