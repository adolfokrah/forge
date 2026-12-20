import { describe, expect, it } from 'vitest'
import { limitMessage, otherFamilies } from './limit-message'

describe('the usage limit message', () => {
  it('names each plan and the other model families', () => {
    expect(limitMessage('antigravity', null)).toContain('your Gemini plan')
    expect(limitMessage('antigravity', null)).toContain(
      'Switch to a Claude, GPT, DeepSeek, Grok or Muse model'
    )
    expect(limitMessage('deepseek', null)).toContain('your DeepSeek plan')
    expect(limitMessage('deepseek', null)).toContain(
      'Switch to a Claude, GPT, Gemini, Grok or Muse model'
    )
    expect(limitMessage('claude', null)).toContain('your Claude plan')
    expect(limitMessage('codex', null)).toContain('your ChatGPT plan')
    expect(limitMessage('codex', null)).toContain(
      'Switch to a Claude, DeepSeek, Gemini, Grok or Muse model'
    )
  })

  it('says when the limit resets, or "soon"', () => {
    expect(limitMessage('claude', null)).toContain('It resets soon.')
    expect(limitMessage('claude', new Date(Date.now() + 3_600_000).toISOString())).toMatch(
      /It resets at /
    )
  })

  it('lists every other family', () => {
    expect(otherFamilies('claude')).toBe('GPT, DeepSeek, Gemini, Grok or Muse')
  })
})
