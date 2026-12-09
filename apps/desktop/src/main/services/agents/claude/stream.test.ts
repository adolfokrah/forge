import { describe, expect, it } from 'vitest'
import { createClaudeParser } from './parse'

const line = (o: unknown): string => JSON.stringify(o)

describe('Claude stream', () => {
  it('streams thinking separately from the reply', () => {
    const parse = createClaudeParser('/p')
    expect(
      parse(
        line({
          type: 'stream_event',
          event: { type: 'content_block_delta', delta: { type: 'thinking_delta', thinking: 'Hmm' } }
        })
      )
    ).toEqual([{ type: 'thinking', delta: 'Hmm' }])
  })

  it('turns TodoWrite into a live list, not a step', () => {
    const parse = createClaudeParser('/p')
    const events = parse(
      line({
        type: 'assistant',
        message: {
          content: [
            {
              type: 'tool_use',
              id: 't1',
              name: 'TodoWrite',
              input: {
                todos: [
                  { content: 'Hero', status: 'completed', activeForm: 'x' },
                  { content: 'Menu', status: 'in_progress', activeForm: 'x' }
                ]
              }
            }
          ]
        }
      })
    )
    expect(events).toEqual([
      {
        type: 'todos',
        items: [
          { text: 'Hero', status: 'completed' },
          { text: 'Menu', status: 'in_progress' }
        ]
      }
    ])
    // Its result is not a step either.
    expect(
      parse(
        line({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1' }] } })
      )
    ).toEqual([])
  })

  it('keeps the tail of command output for the step', () => {
    const parse = createClaudeParser('/p')
    parse(
      line({
        type: 'assistant',
        message: {
          content: [{ type: 'tool_use', id: 'b1', name: 'Bash', input: { command: 'npm test' } }]
        }
      })
    )
    const out = parse(
      line({
        type: 'user',
        message: {
          content: [{ type: 'tool_result', tool_use_id: 'b1', content: 'ok\nall passed\n' }]
        }
      })
    )
    expect(out).toEqual([
      { type: 'step-output', id: 'b1', text: 'ok\nall passed' },
      { type: 'step-end', id: 'b1', ok: true }
    ])
  })

  it('names helpers and Forge skills in plain words', () => {
    const parse = createClaudeParser('/p')
    const [helper, skill, cashiar] = parse(
      line({
        type: 'assistant',
        message: {
          content: [
            {
              type: 'tool_use',
              id: 'a',
              name: 'Agent',
              input: { description: 'Check the menu', prompt: 'x' }
            },
            { type: 'tool_use', id: 's', name: 'Skill', input: { skill: 'forge:forge-design' } },
            {
              type: 'tool_use',
              id: 'c',
              name: 'Skill',
              input: { skill: 'forge-cashiar:forge-cashiar' }
            }
          ]
        }
      })
    )
    expect(helper).toMatchObject({ step: { label: 'Asked a helper: Check the menu' } })
    expect(skill).toMatchObject({ step: { label: 'Followed the design guide' } })
    expect(cashiar).toMatchObject({ step: { label: 'Followed the Cashiar guide' } })
  })
})
