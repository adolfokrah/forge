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
})
