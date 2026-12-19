import { chmod, mkdtemp, writeFile } from 'fs/promises'
import { spawn } from 'child_process'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { fakeTurn } from '@forge/harness/testing'
import { museHarness } from './harness'

// The real Muse Code program, through Forge's harness. Opt-in: set MUSE_BIN to a `muse`
// program. It runs on Muse's own offline echo model, so it needs no Meta account.
const bin = process.env.MUSE_BIN

describe.skipIf(!bin || process.platform === 'win32')('the Muse Code CLI', () => {
  it('runs a turn over ACP and streams the reply', async () => {
    const cwd = await mkdtemp(join(tmpdir(), 'forge-muse-live-'))
    // The echo model takes no model id: swap Forge's `--model …` for the echo provider.
    const echo = join(cwd, 'muse-echo')
    await writeFile(echo, `#!/bin/sh\nexec "${bin}" acp --provider echo\n`)
    await chmod(echo, 0o755)
    const { turn, events } = fakeTurn(cwd, {
      model: 'muse-spark-1.3',
      permissions: 'ask',
      effort: 'medium',
      prompt: 'say hi'
    })
    const run = await museHarness.run(
      turn,
      { bin: echo, env: { ...process.env, MUSE_NO_AUTO_UPDATE: '1' } },
      {
        spawn: (c, a, o) => spawn(c, a, o),
        dataDir: await mkdtemp(join(tmpdir(), 'forge-muse-data-'))
      }
    )
    await run.done
    const text = events.map((e) => (e.type === 'text' ? e.delta : '')).join('')
    expect(events.some((e) => e.type === 'session')).toBe(true)
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
    expect(text).toContain('say hi')
  }, 60_000)
})
