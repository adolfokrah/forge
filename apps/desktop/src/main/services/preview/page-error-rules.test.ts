import { describe, expect, it } from 'vitest'
import { pageErrorMessage } from './page-error-rules'

describe('pageErrorMessage', () => {
  it('is null for a page that loaded fine', () => {
    expect(pageErrorMessage(200, null)).toBeNull()
    expect(pageErrorMessage(404, null)).toBeNull()
  })

  it('names a server error', () => {
    expect(pageErrorMessage(500, null)).toBe(
      "The page shows an error (the site's server answered 500)."
    )
  })

  it('takes the first line of the error overlay', () => {
    expect(pageErrorMessage(200, 'Unexpected token (3:4)\n  at App.tsx')).toBe(
      'The page shows an error: Unexpected token (3:4)'
    )
  })
})
