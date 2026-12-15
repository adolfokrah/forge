import { expect, test } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'fs'
import { join } from 'path'
import { launch, openSample, sampleDir } from './launch'

/** A mono 16-bit WAV: a second of quiet, then a second of a loud tone. */
function wav(): Buffer {
  const rate = 8000
  const n = rate * 2
  const data = Buffer.alloc(n * 2)
  for (let i = 0; i < n; i++) {
    const loud = i >= rate ? 0.9 : 0.05
    data.writeInt16LE(Math.round(Math.sin(i / 4) * loud * 32767), i * 2)
  }
  const head = Buffer.alloc(44)
  head.write('RIFF', 0)
  head.writeUInt32LE(36 + data.length, 4)
  head.write('WAVEfmt ', 8)
  head.writeUInt32LE(16, 16)
  head.writeUInt16LE(1, 20)
  head.writeUInt16LE(1, 22)
  head.writeUInt32LE(rate, 24)
  head.writeUInt32LE(rate * 2, 28)
  head.writeUInt16LE(2, 32)
  head.writeUInt16LE(16, 34)
  head.write('data', 36)
  head.writeUInt32LE(data.length, 40)
  return Buffer.concat([head, data])
}

test('a sound in the chat is decoded for its real waveform and length', async () => {
  const { app, win, home } = await launch()
  await openSample(win)
  mkdirSync(join(sampleDir(home), '.forge', 'generated'), { recursive: true })
  writeFileSync(join(sampleDir(home), '.forge', 'generated', 'tone.wav'), wav())
  const result = await win.evaluate(async () => {
    const forge = (
      window as unknown as {
        forge: {
          projects: { list: () => Promise<{ data: { id: string; name: string }[] }> }
          files: {
            readMedia: (id: string, path: string) => Promise<{ success: boolean; data: Uint8Array }>
          }
        }
      }
    ).forge
    const project = (await forge.projects.list()).data.find((p) => p.name === 'Sample Shop')!
    const res = await forge.files.readMedia(project.id, '.forge/generated/tone.wav')
    const bytes = res.data.buffer.slice(
      res.data.byteOffset,
      res.data.byteOffset + res.data.byteLength
    )
    const audio = await new AudioContext().decodeAudioData(bytes as ArrayBuffer)
    const ch = audio.getChannelData(0)
    const half = ch.length / 2
    let quiet = 0
    let loud = 0
    for (let i = 0; i < ch.length; i++) {
      if (i < half) quiet = Math.max(quiet, Math.abs(ch[i]))
      else loud = Math.max(loud, Math.abs(ch[i]))
    }
    return { duration: audio.duration, quiet, loud }
  })
  expect(result.duration).toBeCloseTo(2, 1)
  // Real sound came back: the tone's samples, not silence.
  expect(result.loud).toBeGreaterThan(0.5)
  await app.close()
})
