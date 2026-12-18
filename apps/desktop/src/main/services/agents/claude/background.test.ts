import { EventEmitter } from 'events'
import { PassThrough } from 'stream'
import { describe, expect, it, vi } from 'vitest'
import type { AgentEvent } from '@shared/models'

vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
vi.mock('../instructions', () => ({ FORGE_PLUGIN_DIR: '/dev/null' }))
const proc = Object.assign(new EventEmitter(), {
  stdout: new PassThrough(),
  stderr: new PassThrough(),
  stdin: new PassThrough(),
  kill: () => true
})
vi.mock('../../../lib/spawn', () => ({ spawnTool: () => proc }))
const { runClaude } = await import('./run')

const line = (o: unknown): boolean => proc.stdout.write(JSON.stringify(o) + '\n')
const tasks = (list: { task_id: string; description: string }[]): boolean =>
  line({ type: 'system', subtype: 'background_tasks_changed', tasks: list })
const result = (text: string): boolean =>
  line({ type: 'result', subtype: 'success', is_error: false, result: text })
const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 20))

describe('work Claude leaves running in the background', () => {
  it('keeps the reply open until it ends and Claude answers again', async () => {
    const events: AgentEvent[] = []
    let closed = false
    proc.stdin.on('finish', () => (closed = true))
    runClaude({
      binary: 'claude',
      env: {},
      cwd: '/tmp',
      prompt: 'run the tests in the background',
      model: 'opus',
      instructions: '',
      connectors: { pluginDirs: [], skillRoots: [], mcp: [], alwaysTools: [] },
      permissions: 'skip',
      ask: () => ({ id: 'x', answer: new Promise(() => null) }),
      onEvent: (e) => events.push(e)
    } as unknown as Parameters<typeof runClaude>[0])

    tasks([{ task_id: 'b1', description: 'Run the tests' }])
    result('Started the tests.')
    await tick()
    // Closing Claude's input now would kill the tests: no end yet.
    expect(events).toContainEqual({
      type: 'background',
      tasks: [{ id: 'b1', label: 'Run the tests' }]
    })
    expect(events.some((e) => e.type === 'done')).toBe(false)
    expect(closed).toBe(false)

    tasks([])
    result('All tests pass.')
    await tick()
    expect(events.filter((e) => e.type === 'done')).toEqual([
      { type: 'done', ok: true, message: null }
    ])
    expect(closed).toBe(true)
  })
})
