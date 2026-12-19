import { mkdir, rename, rm, stat } from 'node:fs/promises'
import type { VoiceModelId, VoiceStatus } from '@shared/models'
import { downloadVerified } from '../agents/managed'
import {
  integrityOf,
  modelPath,
  modelUrl,
  VOICE_DIR,
  VOICE_MODELS,
  voiceModel,
  voiceSupported
} from './catalog'

type Fetch = typeof fetch

/** Installed means the file is there at its full size (it is only renamed in once checked). */
async function installed(id: VoiceModelId, dir: string): Promise<boolean> {
  const m = voiceModel(id)
  const s = await stat(modelPath(m, dir)).catch(() => null)
  return s?.size === m.bytes
}

export async function voiceStatus(dir = VOICE_DIR): Promise<VoiceStatus> {
  return {
    supported: voiceSupported(),
    models: await Promise.all(
      VOICE_MODELS.map(async (m) => ({
        id: m.id,
        bytes: m.bytes,
        installed: await installed(m.id, dir)
      }))
    )
  }
}

const running = new Map<VoiceModelId, Promise<void>>()

/** Downloads a model once, checks its sha256, then moves it into place. Repeat calls share the run. */
export function installVoiceModel(
  id: VoiceModelId,
  onProgress: (percent: number | null, mb: number) => void,
  dir = VOICE_DIR,
  fetchImpl: Fetch = fetch
): Promise<void> {
  const current = running.get(id)
  if (current) return current
  const run = (async () => {
    if (await installed(id, dir)) return
    const m = voiceModel(id)
    await mkdir(dir, { recursive: true })
    const part = `${modelPath(m, dir)}.part`
    try {
      await downloadVerified(modelUrl(m), integrityOf(m), part, onProgress, fetchImpl)
      await rename(part, modelPath(m, dir))
    } finally {
      await rm(part, { force: true })
    }
  })().finally(() => running.delete(id))
  running.set(id, run)
  return run
}

export async function removeVoiceModel(id: VoiceModelId, dir = VOICE_DIR): Promise<void> {
  await rm(modelPath(voiceModel(id), dir), { force: true })
}
