import { describe, expect, it } from 'vitest'
import { countDiff, describeCommand, itemOk, tail } from './items'

describe('Codex items', () => {
  it('counts a diff and peeks at the added lines', () => {
    expect(countDiff('--- a\n+++ b\n-old\n+new\n+more')).toEqual({
      added: 2,
      removed: 1,
      preview: 'new\nmore'
    })
  })

  it('treats plain content as a new file', () => {
    expect(countDiff('line one\nline two')).toMatchObject({ added: 2, removed: 0 })
  })

  it('words commands and judges results', () => {
    expect(describeCommand('rg foo')).toBe('Looked through the project')
    expect(describeCommand('git log')).toBe('Checked the saved versions')
    expect(itemOk({ type: 'commandExecution', id: 'c', exitCode: 1, status: 'failed' })).toBe(false)
    expect(itemOk({ type: 'mcpToolCall', id: 'm', status: 'completed' })).toBe(true)
    expect(itemOk({ type: 'mcpToolCall', id: 'm', status: 'declined' })).toBe(false)
  })

  it('keeps the last output lines', () => {
    const long = Array.from({ length: 50 }, (_, i) => `l${i}`).join('\n')
    expect(tail(long).split('\n')).toHaveLength(40)
  })
})
