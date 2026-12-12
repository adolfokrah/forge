import { describe, expect, it } from 'vitest'
import { fixRequest } from './fix-request'

describe('fixRequest', () => {
  it('states the problem and asks for a fix', () => {
    expect(fixRequest("The preview didn't start.")).toBe(
      "The preview didn't start.\n\nPlease fix it."
    )
  })

  it('adds the last lines of what Forge saw', () => {
    const logs = Array.from({ length: 50 }, (_, i) => `line ${i}`).join('\n')
    const text = fixRequest('The site did not build.', logs)
    expect(text).toContain('What Forge saw:\n```\nline 10\n')
    expect(text).not.toContain('line 9\n')
    expect(text.endsWith('line 49\n```\n\nPlease fix it.')).toBe(true)
  })
})
