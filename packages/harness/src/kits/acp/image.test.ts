import { describe, expect, it } from 'vitest'
import { spawn } from 'child_process'
import { mkdtemp } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { FAKE_ACP_AGENT, fakeTurn } from '../../testing'
import { defineAcpHarness } from './define'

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

describe('a picture in an ACP reply', () => {
  it('reaches Forge as an image to save, not as lost text', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'acp-image-'))
    const { turn, events } = fakeTurn(dir, { prompt: 'MAKE_IMAGE' })
    const run = await harness.run(
      turn,
      { bin: process.execPath, env: process.env },
      { spawn: (c, a, o) => spawn(c, a, o), dataDir: dir }
    )
    await run.done
    expect(events).toContainEqual({
      type: 'image-made',
      data: 'iVBORw0KGgo=',
      mimeType: 'image/png'
    })
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
  })

  it('sends attached pictures as images to an agent that takes them', async () => {
    const { writeFile, readFile } = await import('fs/promises')
    const dir = await mkdtemp(join(tmpdir(), 'acp-attach-'))
    const log = join(dir, 'agent.log')
    const pic = join(dir, 'shot.png')
    await writeFile(pic, Buffer.from('89504e470d0a1a0a', 'hex'))
    const { turn } = fakeTurn(dir, { prompt: 'Hello', images: [pic] })
    const run = await harness.run(
      turn,
      { bin: process.execPath, env: { ...process.env, FAKE_ACP_LOG: log } },
      { spawn: (c, a, o) => spawn(c, a, o), dataDir: dir }
    )
    await run.done
    const prompt = (await readFile(log, 'utf-8'))
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l))
      .find((l) => l.method === 'session/prompt')
    expect(prompt.params.prompt[0]).toEqual({
      type: 'image',
      mimeType: 'image/png',
      data: Buffer.from('89504e470d0a1a0a', 'hex').toString('base64')
    })
  })
})
