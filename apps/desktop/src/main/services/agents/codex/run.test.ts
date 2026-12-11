import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  app: { getVersion: () => '0' }
}))
vi.mock('../instructions', () => ({
  FORGE_PLUGIN_DIR: '/dev/null',
  agentInstructions: async () => ''
}))
const { stepsForItem } = await import('./items')
const { mcpApproval, answerElicitation } = await import('./approvals')

const cwd = '/p'

describe('Codex steps', () => {
  it('words commands for non-developers', () => {
    expect(
      stepsForItem({ type: 'commandExecution', id: 'c1', command: 'pnpm add zod' }, cwd)[0].label
    ).toBe('Added a package')
  })

  it('turns each file change into a step with line counts and a peek', () => {
    const steps = stepsForItem(
      {
        type: 'fileChange',
        id: 'f1',
        changes: [
          {
            path: '/p/src/App.tsx',
            kind: { type: 'update' },
            diff: '@@ -1 +1,2 @@\n-old\n+new\n+more'
          },
          {
            path: '/p/src/components/Hero.tsx',
            kind: { type: 'add' },
            diff: 'export function Hero() {}'
          }
        ]
      },
      cwd
    )
    expect(steps.map((s) => [s.id, s.label, s.added, s.removed])).toEqual([
      ['f1', 'Updated the page layout', 2, 1],
      ['f1:1', 'Created the Hero section', 1, 0]
    ])
    expect(steps[0].preview).toBe('new\nmore')
  })

  it('ignores items that are not actions', () => {
    expect(stepsForItem({ type: 'reasoning', id: 'r' }, cwd)).toEqual([])
  })
})

describe('Codex connector tools', () => {
  it('asks before tools that can change something in "Always ask"', () => {
    expect(mcpApproval('linear', 'ask')).toBe('writes')
    expect(mcpApproval('linear', 'auto')).toBe('approve')
    expect(mcpApproval('forge-browser', 'ask')).toBe('approve')
  })

  it('turns Codex tool approvals into cards and declines anything else a server asks', async () => {
    const asked: unknown[] = []
    const answer = (decision: 'allow' | 'deny' | 'always') => (p: unknown) => {
      asked.push(p)
      return { id: 'x', answer: Promise.resolve({ kind: 'permission' as const, decision }) }
    }
    const approval = {
      serverName: 'linear',
      message: 'Allow?',
      _meta: { codex_approval_kind: 'mcp_tool_call', tool_name: 'create_issue' }
    }
    expect(await answerElicitation(approval, answer('allow'))).toEqual({
      action: 'accept',
      content: null,
      _meta: null
    })
    expect(await answerElicitation(approval, answer('always'))).toMatchObject({
      action: 'accept',
      _meta: { persist: 'session' }
    })
    expect(await answerElicitation(approval, answer('deny'))).toMatchObject({ action: 'decline' })
    expect(asked[0]).toMatchObject({ kind: 'permission', title: 'Use create_issue (linear)' })
    const form = { serverName: 'x', message: 'Your password?', _meta: null }
    expect(await answerElicitation(form, answer('allow'))).toMatchObject({ action: 'decline' })
    expect(asked).toHaveLength(3)
  })
})
