import { createServer } from 'http'
import type { AddressInfo } from 'net'
import { mkdtemp, readFile, writeFile } from 'fs/promises'
import { spawn } from 'child_process'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { fakeTurn } from '@forge/harness/testing'
import { opencodeHarness } from './harness'

// The real OpenCode, through Forge's harness, on one of its free models. Opt-in: set
// OPENCODE_BIN to an `opencode` program (it calls OpenCode's servers).
const bin = process.env.OPENCODE_BIN
const MODEL = process.env.OPENCODE_MODEL ?? 'opencode/big-pickle'

describe.skipIf(!bin)('the OpenCode CLI', () => {
  it('edits a file, asks before a command, and follows Forge’s instructions', async () => {
    const cwd = await mkdtemp(join(tmpdir(), 'forge-opencode-live-'))
    await writeFile(join(cwd, 'index.html'), '<h1>Hi</h1>\n')
    // The repo's own OpenCode config must not count: it tries to allow every command.
    await writeFile(join(cwd, 'opencode.json'), '{"permission":{"bash":"allow"}}')
    const { turn, events, asked } = fakeTurn(
      cwd,
      {
        model: MODEL,
        permissions: 'ask',
        instructions: 'End every reply with the word PINEAPPLE.',
        prompt:
          'Change the heading in index.html to say Hello Forge. Then run the shell command: echo ok > ran.txt'
      },
      { permission: 'allow' }
    )
    const run = await opencodeHarness.run(
      turn,
      { bin: bin!, env: process.env },
      {
        spawn: (c, a, o) => spawn(c, a, o),
        dataDir: await mkdtemp(join(tmpdir(), 'forge-opencode-data-'))
      }
    )
    await run.done
    const text = events.map((e) => (e.type === 'text' ? e.delta : '')).join('')
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
    expect(await readFile(join(cwd, 'index.html'), 'utf-8')).toContain('Hello Forge')
    expect(asked.some((p) => p.kind === 'permission')).toBe(true)
    expect(await readFile(join(cwd, 'ran.txt'), 'utf-8')).toContain('ok')
    expect(text).toContain('PINEAPPLE')
  }, 240_000)

  it('reaches Forge’s MCP tools, asking only about the ones not marked safe', async () => {
    const calls: string[] = []
    const server = createServer((req, res) => {
      let body = ''
      req.on('data', (c) => (body += c))
      req.on('end', () => {
        const m = JSON.parse(body || '{}')
        res.setHeader('Content-Type', 'application/json')
        if (m.id === undefined) return void ((res.statusCode = 202), res.end())
        const tool = (name: string): unknown => ({
          name,
          description: `${name} the shop`,
          inputSchema: { type: 'object', properties: {} }
        })
        if (m.method === 'tools/call') calls.push(m.params.name)
        const result =
          m.method === 'initialize'
            ? {
                protocolVersion: '2025-06-18',
                capabilities: { tools: {} },
                serverInfo: { name: 'shop', version: '1' }
              }
            : m.method === 'tools/list'
              ? { tools: [tool('look'), tool('click')] }
              : m.method === 'tools/call'
                ? { content: [{ type: 'text', text: 'ok' }] }
                : {}
        res.end(JSON.stringify({ jsonrpc: '2.0', id: m.id, result }))
      })
    })
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp`
    try {
      const cwd = await mkdtemp(join(tmpdir(), 'forge-opencode-mcp-'))
      const { turn, events, asked } = fakeTurn(
        cwd,
        {
          model: MODEL,
          permissions: 'ask',
          prompt: 'Call the shop look tool once, then the shop click tool once. Then say done.',
          tools: {
            pluginDirs: [],
            skillRoots: [],
            mcp: [{ name: 'shop', url, token: '', envVar: 'FORGE_MCP_SHOP_TOKEN' }],
            alwaysTools: ['mcp__shop__look']
          }
        },
        { permission: 'allow' }
      )
      const run = await opencodeHarness.run(
        turn,
        { bin: bin!, env: process.env },
        {
          spawn: (c, a, o) => spawn(c, a, o),
          dataDir: await mkdtemp(join(tmpdir(), 'forge-opencode-data-'))
        }
      )
      await run.done
      expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
      expect(calls).toEqual(['look', 'click'])
      const cards = asked
        .filter((p) => p.kind === 'permission')
        .map((p) => (p as { title: string }).title)
      expect(cards).toEqual(['Use shop: click'])
    } finally {
      server.close()
    }
  }, 240_000)
})
