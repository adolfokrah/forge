import { utilityProcess, type UtilityProcess } from 'electron'
import { join } from 'node:path'
import { modelPath, voiceModel } from './catalog'
import type { VoiceModelId } from '@shared/models'

type Reply = { id: number; text?: string; error?: string }

/** A read that takes longer than this has hung (a stuck GPU call): the worker restarts. */
const READ_LIMIT_MS = 120_000

let child: UtilityProcess | null = null
let next = 0
const waiting = new Map<number, { resolve: (t: string) => void; reject: (e: Error) => void }>()

/** The speech worker, started on first use and kept warm with its model loaded. */
function worker(): UtilityProcess {
  if (child) return child
  const p = utilityProcess.fork(join(__dirname, 'voice-worker.js'), [], {
    serviceName: 'Forge voice'
  })
  p.on('message', (r: Reply) => {
    const w = waiting.get(r.id)
    if (!w) return
    waiting.delete(r.id)
    if (r.error) w.reject(new Error(r.error))
    else w.resolve(r.text ?? '')
  })
  p.on('exit', () => {
    child = null
    for (const w of waiting.values())
      w.reject(new Error('Voice typing stopped unexpectedly. Try again.'))
    waiting.clear()
  })
  child = p
  return p
}

/** Turns 16 kHz mono audio into text with a downloaded model. */
export function transcribe(id: VoiceModelId, pcm: Float32Array, rate: number): Promise<string> {
  const job = { id: ++next, model: modelPath(voiceModel(id)), pcm, rate }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (!waiting.has(job.id)) return
      // Killing it rejects every waiting read (see 'exit'); the next read starts a fresh one.
      child?.kill()
    }, READ_LIMIT_MS)
    waiting.set(job.id, {
      resolve: (t) => {
        clearTimeout(timer)
        resolve(t)
      },
      reject: (e) => {
        clearTimeout(timer)
        reject(e)
      }
    })
    worker().postMessage(job)
  })
}

/** Asks the worker to free its model and exit; kills it if it hasn't within a second. */
export function stopVoiceWorker(): void {
  const p = child
  if (!p) return
  child = null
  p.postMessage({ stop: true })
  setTimeout(() => p.kill(), 1000).unref()
}
