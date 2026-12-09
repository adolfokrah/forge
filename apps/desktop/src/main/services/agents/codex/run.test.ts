import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  app: { getVersion: () => '0' }
}))
vi.mock('../instructions', () => ({
  FORGE_PLUGIN_DIR: '/dev/null',
  agentInstructions: async () => ''
}))
const { stepsForItem } = await import('./run')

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
