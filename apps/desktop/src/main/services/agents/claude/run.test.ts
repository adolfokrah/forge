import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
vi.mock('../instructions', () => ({ FORGE_PLUGIN_DIR: '/dev/null' }))
const { allowedTools } = await import('./run')

describe('what Claude may do without a card', () => {
  it('asks before running code or opening web pages in "Always ask"', () => {
    const ask = allowedTools('ask', ['mcp__forge-browser__look']).split(',')
    for (const t of ['Bash(node:*)', 'Bash(npx:*)', 'Bash(npm:*)', 'Bash(pnpm:*)', 'WebFetch'])
      expect(ask).not.toContain(t)
    expect(ask).toContain('Bash(git status:*)')
    expect(ask).toContain('mcp__forge-browser__look')
  })

  it('lets the other modes install and run things on their own', () => {
    for (const level of ['auto', 'skip'] as const) {
      const tools = allowedTools(level, []).split(',')
      expect(tools).toContain('Bash(npm:*)')
      expect(tools).toContain('WebFetch')
    }
  })
})
