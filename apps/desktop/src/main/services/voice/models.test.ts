import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

const body = Buffer.from('fake gguf')
vi.mock('./catalog', async (orig) => {
  const real = await orig<typeof import('./catalog')>()
  const fake = {
    ...real.VOICE_MODELS[0],
    file: 'fake.gguf',
    bytes: body.length,
    sha256: createHash('sha256').update(body).digest('hex')
  }
  return { ...real, VOICE_MODELS: [fake], voiceModel: () => fake }
})

const { installVoiceModel, removeVoiceModel, voiceStatus } = await import('./models')

let dir = ''
afterEach(() => rm(dir, { recursive: true, force: true }))

describe('voice models', () => {
  it('downloads, checks and installs a model, then removes it', async () => {
    dir = await mkdtemp(join(tmpdir(), 'voice-'))
    const fetchImpl = vi.fn(async () => new Response(body)) as unknown as typeof fetch
    expect((await voiceStatus(dir)).models[0].installed).toBe(false)
    await installVoiceModel('parakeet-v3', () => {}, dir, fetchImpl)
    expect(await readFile(join(dir, 'fake.gguf'))).toEqual(body)
    expect((await voiceStatus(dir)).models[0].installed).toBe(true)
    await removeVoiceModel('parakeet-v3', dir)
    expect((await voiceStatus(dir)).models[0].installed).toBe(false)
  })

  it('refuses a file that does not match its checksum', async () => {
    dir = await mkdtemp(join(tmpdir(), 'voice-'))
    const fetchImpl = vi.fn(async () => new Response('tampered')) as unknown as typeof fetch
    await expect(installVoiceModel('parakeet-v3', () => {}, dir, fetchImpl)).rejects.toThrow(
      /checksum/
    )
    expect((await voiceStatus(dir)).models[0].installed).toBe(false)
  })
})
