import { describe, expect, it } from 'vitest'
import { describeTool, parseClaudeLine } from './parse'

const cwd = '/Users/me/Forge/projects/brewline'
const line = (o: object): string => JSON.stringify(o)

describe('parseClaudeLine', () => {
  it('reads the session id from init', () => {
    expect(
      parseClaudeLine(line({ type: 'system', subtype: 'init', session_id: 's1' }), cwd)
    ).toEqual([{ type: 'session', sessionId: 's1' }])
  })

  it('streams text deltas and ignores other stream events', () => {
    const delta = {
      type: 'stream_event',
      event: { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Hi' } }
    }
    expect(parseClaudeLine(line(delta), cwd)).toEqual([{ type: 'text', delta: 'Hi' }])
    expect(
      parseClaudeLine(line({ type: 'stream_event', event: { type: 'message_start' } }), cwd)
    ).toEqual([])
  })

  it('turns tool calls into plain-language steps, not repeated text', () => {
    const msg = {
      type: 'assistant',
      message: {
        content: [
          { type: 'text', text: 'already streamed' },
          {
            type: 'tool_use',
            id: 't1',
            name: 'Write',
            input: { file_path: `${cwd}/src/components/PricingTable.tsx` }
          }
        ]
      }
    }
    expect(parseClaudeLine(line(msg), cwd)).toMatchObject([
      {
        type: 'step-start',
        step: {
          id: 't1',
          label: 'Created the Pricing Table section',
          detail: 'src/components/PricingTable.tsx',
          state: 'running'
        }
      }
    ])
  })

  it('ends steps from tool results and finishes on result', () => {
    const res = {
      type: 'user',
      message: { content: [{ type: 'tool_result', tool_use_id: 't1', is_error: true }] }
    }
    expect(parseClaudeLine(line(res), cwd)).toEqual([{ type: 'step-end', id: 't1', ok: false }])
    expect(
      parseClaudeLine(line({ type: 'result', subtype: 'success', is_error: false }), cwd)
    ).toEqual([{ type: 'done', ok: true, message: null }])
  })

  it('ignores lines that are not JSON', () => {
    expect(parseClaudeLine('warning: something', cwd)).toEqual([])
  })
})

describe('describeTool', () => {
  it('words common actions for non-developers', () => {
    expect(describeTool('Edit', { file_path: `${cwd}/src/App.tsx` }, cwd).label).toBe(
      'Updated the page layout'
    )
    expect(describeTool('Bash', { command: 'pnpm add framer-motion' }, cwd).label).toBe(
      'Added a package'
    )
    expect(describeTool('Grep', { pattern: 'Hero' }, cwd).label).toBe('Searched the project')
  })
})

describe('describeChange', () => {
  it('counts lines for new files and edits', async () => {
    const { describeChange } = await import('./parse')
    expect(describeChange('Write', { content: 'a\nb\nc' })).toEqual({
      added: 3,
      removed: 0,
      preview: 'a\nb\nc'
    })
    expect(describeChange('Edit', { old_string: 'x', new_string: 'y\nz' })).toMatchObject({
      added: 2,
      removed: 1
    })
    expect(describeChange('Read', {})).toEqual({})
  })
})
