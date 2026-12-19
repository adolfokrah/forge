import { describe, expect, it } from 'vitest'
import { joinText, splitAudio } from './audio'

describe('splitAudio', () => {
  it('keeps short recordings whole', () => {
    expect(splitAudio(new Float32Array(16_000), 16_000, 30_000)).toHaveLength(1)
  })

  it('cuts long recordings at the quietest moment near each limit', () => {
    const pcm = new Float32Array(16_000 * 70).fill(0.5)
    pcm.fill(0, 16_000 * 29, 16_000 * 29 + 800) // a pause just before 30 s
    const parts = splitAudio(pcm, 16_000, 30_000)
    expect(parts.reduce((n, p) => n + p.length, 0)).toBe(pcm.length)
    expect(parts[0].length).toBeGreaterThan(16_000 * 29)
    expect(parts[0].length).toBeLessThan(16_000 * 29 + 800)
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(16_000 * 30)
  })
})

describe('joinText', () => {
  it('joins pieces with single spaces and drops empty ones', () => {
    expect(joinText([' Hello ', '', 'world.'])).toBe('Hello world.')
  })
})
