import { describe, expect, it } from 'vitest'
import { withoutFrameBlock } from './frame-headers'

describe('payment pages in the preview', () => {
  it('drops only the rules that keep a page out of frames', () => {
    expect(
      withoutFrameBlock({
        'X-Frame-Options': ['SAMEORIGIN'],
        'Content-Security-Policy': ["default-src 'self'; frame-ancestors 'self'; img-src data:"],
        'Set-Cookie': ['a=1']
      })
    ).toEqual({
      'Content-Security-Policy': ["default-src 'self'; img-src data:"],
      'Set-Cookie': ['a=1']
    })
  })

  it('removes a policy that was only frame-ancestors', () => {
    expect(withoutFrameBlock({ 'content-security-policy': ["frame-ancestors 'none'"] })).toEqual({})
  })
})
