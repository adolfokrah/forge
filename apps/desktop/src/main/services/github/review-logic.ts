import type { ReviewRequest } from '@shared/models'

// Pure pieces of "send for review" (pull requests).

/** A pull request as GitHub's API returns it. */
export interface ApiPull {
  number: number
  title: string
  html_url: string
  state: string
  merged_at: string | null
  updated_at: string
  head: { ref: string }
}

/** A short branch-safe name from a review title. */
export const slug = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'changes'

/** A pull request in the shape the app shows. */
export const toReview = (p: ApiPull): ReviewRequest => ({
  number: p.number,
  title: p.title,
  url: p.html_url,
  branch: p.head.ref,
  state: p.merged_at ? 'merged' : p.state === 'open' ? 'open' : 'closed',
  updatedAt: p.updated_at
})
