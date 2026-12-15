import { describe, expect, it } from 'vitest'
import { isEditorUrl, withoutFrameBlock } from './frame-headers'

describe('withoutFrameBlock', () => {
  it('drops X-Frame-Options and frame-ancestors, keeping the rest', () => {
    expect(
      withoutFrameBlock({
        'x-frame-options': ['SAMEORIGIN'],
        'content-security-policy': ["frame-ancestors 'self'"],
        'content-type': ['text/html']
      })
    ).toEqual({ 'content-type': ['text/html'] })
    expect(
      withoutFrameBlock({
        'Content-Security-Policy': ["default-src 'self'; frame-ancestors 'self'"]
      })
    ).toEqual({ 'Content-Security-Policy': ["default-src 'self'"] })
  })
})

describe('isEditorUrl', () => {
  it("matches only Forge's editor ports on 127.0.0.1", () => {
    expect(isEditorUrl('http://127.0.0.1:4300/?theme=dark', [4300])).toBe(true)
    expect(isEditorUrl('http://127.0.0.1:4301/', [4300])).toBe(false)
    expect(isEditorUrl('http://localhost:4300/', [4300])).toBe(false)
    expect(isEditorUrl('nope', [4300])).toBe(false)
  })
})
