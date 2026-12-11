import { describe, expect, it } from 'vitest'
import { slug, toReview, type ApiPull } from './review-logic'

const pull = (ref: string, extra: Partial<ApiPull> = {}): ApiPull => ({
  number: 1,
  title: 'T',
  html_url: 'https://github.com/a/b/pull/1',
  state: 'open',
  merged_at: null,
  updated_at: '2026-01-01',
  head: { ref },
  ...extra
})

describe('review logic', () => {
  it('makes branch-safe names, with a fallback', () => {
    expect(slug('  New Pricing Page!! ')).toBe('new-pricing-page')
    expect(slug('!!!')).toBe('changes')
    expect(slug('a'.repeat(60))).toHaveLength(40)
  })

  it('reads merged, open and closed reviews', () => {
    expect(toReview(pull('forge/x')).state).toBe('open')
    expect(toReview(pull('forge/x', { state: 'closed' })).state).toBe('closed')
    expect(toReview(pull('forge/x', { state: 'closed', merged_at: 'now' })).state).toBe('merged')
  })
})
