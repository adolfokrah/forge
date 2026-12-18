import { spawn } from 'child_process'
import { mkdtemp, readFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { expect, it } from 'vitest'
import { FAKE_ACP_AGENT, fakeTurn } from '../../testing'
import { defineAcpHarness } from './define'

// Stop ends the agent's turn its own way (session/cancel), so the conversation it saves
// is clean for the next message, instead of only killing the program.
it('Stop cancels the session’s turn before stopping the agent', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'acp-cancel-'))
  const log = join(dir, 'agent.log')
  const harness = defineAcpHarness({
    id: 'fake-acp',
    meta: {
      product: 'Fake',
      name: 'Fake',
      planName: 'Fake',
      maker: 'Fake',
      bills: 'nothing',
      about: 'A stand-in.',
      signInLabel: 'Sign in',
      signedOutText: 'Sign in.',
      tile: '<svg xmlns="http://www.w3.org/2000/svg"/>'
    },
    can: { slashCommands: true, projectNotes: true },
    binary: 'fake',
    models: async () => [],
    agent: { name: 'Fake' },
    args: () => ['-e', FAKE_ACP_AGENT]
  })
  const { turn, events } = fakeTurn(dir, { prompt: 'WAIT' })
  const run = await harness.run(
    turn,
    { bin: process.execPath, env: { ...process.env, FAKE_ACP_LOG: log } },
    { spawn: (c, a, o) => spawn(c, a, o), dataDir: dir }
  )
  await new Promise((r) => setTimeout(r, 600))
  run.cancel()
  await run.done
  await new Promise((r) => setTimeout(r, 300))
  const methods = (await readFile(log, 'utf-8'))
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l).method)
  expect(methods).toContain('session/cancel')
  expect(events.at(-1)).toMatchObject({ type: 'done', ok: false, message: 'Stopped.' })
})
