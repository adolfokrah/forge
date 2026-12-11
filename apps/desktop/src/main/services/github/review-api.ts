import type { ReviewRequest } from '@shared/models'
import { api } from './auth'
import { toReview, type ApiPull } from './review-logic'

// What GitHub says about reviews (pull requests) and branch rules.

/**
 * Whether GitHub only accepts changes to this branch through a pull request
 * (a ruleset or branch protection). Rules are readable with the app's
 * metadata permission; classic protection details need admin, so a protected
 * branch without visible rules is also treated as review-only.
 */
export async function requiresReview(fullName: string, b: string): Promise<boolean> {
  try {
    const rules = await api<{ type: string }[] | null>(
      `/repos/${fullName}/rules/branches/${encodeURIComponent(b)}`
    )
    if (rules?.some((r) => r.type === 'pull_request')) return true
    const info = await api<{ protected?: boolean } | null>(
      `/repos/${fullName}/branches/${encodeURIComponent(b)}`
    )
    return !!info?.protected
  } catch {
    return false
  }
}

async function listOpenReviews(fullName: string): Promise<ReviewRequest[]> {
  const prs = await api<ApiPull[] | null>(`/repos/${fullName}/pulls?state=open&per_page=30`)
  return (prs ?? []).filter((p) => p.head.ref.startsWith('forge/')).map(toReview)
}

/** The open review Forge is adding to, if any. */
export async function openReview(fullName: string): Promise<ReviewRequest | null> {
  try {
    const prs = await listOpenReviews(fullName)
    return prs[0] ?? null
  } catch {
    return null
  }
}
