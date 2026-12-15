import { readFileSync } from 'fs'
import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
vi.mock('../instructions', () => ({ FORGE_PLUGIN_DIR: '/dev/null' }))
const { allowedTools } = await import('./run')

describe('what Claude may do without a card', () => {
  it('asks before running code or opening web pages in "Always ask"', () => {
    const ask = allowedTools('ask', ['mcp__forge-browser__look']).split(',')
    for (const t of ['Bash(node:*)', 'Bash(npx:*)', 'Bash(npm:*)', 'Bash(pnpm:*)', 'WebFetch'])
      expect(ask).not.toContain(t)
    // git status runs a repository's core.fsmonitor program.
    expect(ask).not.toContain('Bash(git status:*)')
    expect(ask).toContain('Bash(ls:*)')
    expect(ask).toContain('mcp__forge-browser__look')
  })

  it('never pre-approves git commands that can write files (--output)', () => {
    for (const level of ['ask', 'auto', 'skip'] as const) {
      const tools = allowedTools(level, []).split(',')
      expect(tools).not.toContain('Bash(git log:*)')
      expect(tools).not.toContain('Bash(git diff:*)')
    }
  })

  it('lets the other modes install and run things on their own', () => {
    for (const level of ['auto', 'skip'] as const) {
      const tools = allowedTools(level, []).split(',')
      expect(tools).toContain('Bash(npm:*)')
      expect(tools).toContain('WebFetch')
    }
  })
})

describe('connector keys never reach the AI environment', () => {
  it('passes them in a file Claude reads once, not in env or argv', async () => {
    const { EventEmitter } = await import('events')
    const { PassThrough } = await import('stream')
    const { existsSync } = await import('fs')
    const calls: { args: string[]; env: NodeJS.ProcessEnv }[] = []
    const procs: InstanceType<typeof EventEmitter>[] = []
    vi.doMock('../../../lib/spawn', () => ({
      spawnTool: (_bin: string, args: string[], o: { env: NodeJS.ProcessEnv }) => {
        calls.push({ args, env: o.env })
        const p = Object.assign(new EventEmitter(), {
          stdout: new PassThrough(),
          stderr: new PassThrough(),
          stdin: new PassThrough(),
          kill: () => true
        })
        procs.push(p)
        return p
      }
    }))
    vi.resetModules()
    const { runClaude } = await import('./run')
    runClaude({
      binary: 'claude',
      env: { PATH: '/usr/bin' },
      cwd: '/tmp',
      prompt: 'hi',
      model: 'opus',
      instructions: 'Project notes: the site is a bakery.',
      connectors: {
        // The project's own skills arrive as a plugin folder Forge built (project-skills.ts).
        pluginDirs: ['/tmp/forge-skills-abc'],
        skillRoots: [],
        mcp: [
          { name: 'neon', url: 'https://x', token: 'napi_secret', envVar: 'FORGE_MCP_NEON_TOKEN' }
        ],
        alwaysTools: [],
        instructions: '',
        reminder: ''
      },
      permissions: 'ask',
      ask: () => ({ id: 'x', answer: new Promise(() => null) }),
      onEvent: () => null
    } as unknown as Parameters<typeof runClaude>[0])
    const { args, env } = calls[0]
    expect(JSON.stringify(env)).not.toContain('napi_secret')
    expect(args.join(' ')).not.toContain('napi_secret')
    // The project's own Claude settings, hooks and MCP servers come from the repo: never loaded.
    expect(args[args.indexOf('--setting-sources') + 1]).toBe('user')
    expect(args).toContain('--strict-mcp-config')
    expect(args[args.indexOf('/tmp/forge-skills-abc') - 1]).toBe('--plugin-dir')
    const file = args[args.indexOf('--mcp-config') + 1]
    expect(existsSync(file)).toBe(true)
    // Long texts go in files, not the command line (Windows caps it at ~32,000 characters).
    expect(args).not.toContain('--append-system-prompt')
    const prompt = args[args.indexOf('--append-system-prompt-file') + 1]
    expect(readFileSync(prompt, 'utf-8')).toBe('Project notes: the site is a bakery.')
    expect(args.join(' ')).not.toContain('bakery')
    const settings = args[args.indexOf('--settings') + 1]
    expect(JSON.parse(readFileSync(settings, 'utf-8'))).toHaveProperty('sandbox')
    // Windows caps the whole command line at about 32,000 characters and Linux caps one
    // argument at 128 KB, so every argument must stay a flag, a name or a path.
    expect(Math.max(...args.map((a) => a.length))).toBeLessThan(2000)
    expect(args.join(' ').length).toBeLessThan(8000)
    procs[0].emit('exit', 0, null)
    expect(existsSync(file)).toBe(false)
    expect(existsSync(prompt)).toBe(false)
    expect(existsSync(settings)).toBe(false)
  })
})
