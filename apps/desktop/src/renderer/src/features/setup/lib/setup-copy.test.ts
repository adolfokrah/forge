import { describe, expect, it } from 'vitest'
import type { ToolStatus } from '@shared/models'
import { isInstalling, missingList, toolDetail } from './setup-copy'

const tool = (over: Partial<ToolStatus> = {}): ToolStatus => ({
  id: 'git',
  installed: true,
  version: '2.40',
  ok: true,
  note: null,
  ...over
})

describe('toolDetail', () => {
  it('shows the version when ready', () => {
    expect(toolDetail(tool())).toBe(
      'Ready · version 2.40. Saves a version after every change, so you can always go back.'
    )
  })
  it('prefers the note when something is wrong', () => {
    expect(toolDetail(tool({ ok: false, note: 'Version 16 is too old' }))).toBe(
      'Version 16 is too old'
    )
  })
  it('says it is missing otherwise', () => {
    expect(toolDetail(tool({ id: 'node', ok: false, installed: false }))).toMatch(
      /^Not on this .+ yet\. Runs the live preview of your site\.$/
    )
  })
})

describe('isInstalling', () => {
  it('is true while running or waiting', () => {
    expect(isInstalling(undefined)).toBe(false)
    expect(isInstalling({ target: 'git', state: 'running', percent: null, message: '' })).toBe(true)
    expect(isInstalling({ target: 'git', state: 'waiting', percent: null, message: '' })).toBe(true)
    expect(isInstalling({ target: 'git', state: 'failed', percent: null, message: '' })).toBe(false)
  })
})

describe('missingList', () => {
  it('names what blocks Continue', () => {
    expect(missingList([tool(), tool({ id: 'node', ok: false })], false)).toEqual([
      'Node.js',
      'an AI helper (OpenCode works free, with no account)'
    ])
    expect(missingList(null, true)).toEqual([])
  })
})
