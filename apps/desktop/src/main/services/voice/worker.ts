// Runs in its own utility process: a crash or a stuck GPU in the speech engine never takes Forge down.
import { join } from 'node:path'
import { splitAudio, joinText } from './audio'

interface Stop {
  stop: true
}

interface Job {
  id: number
  model: string
  pcm: Float32Array
  rate: number
}

type Engine = typeof import('transcribe-cpp')
type Model = Awaited<ReturnType<Engine['TranscribeModel']['load']>>

let engine: Engine | null = null
let loaded: { path: string; model: Model } | null = null
let queue: Promise<unknown> = Promise.resolve()

async function load(path: string): Promise<Model> {
  if (loaded?.path === path) return loaded.model
  loaded?.model.dispose()
  loaded = null
  engine ??= await import('transcribe-cpp')
  if (process.versions.electron && !process.env.TRANSCRIBE_LIBRARY) {
    // koffi opens the native library outside Electron's archive-aware file system.
    const dir = engine.artifactDir()
    const unpacked = dir.replace(/\.asar([\\/])/, '.asar.unpacked$1')
    if (unpacked !== dir) {
      const lib =
        process.platform === 'win32'
          ? 'transcribe.dll'
          : process.platform === 'darwin'
            ? 'libtranscribe.dylib'
            : 'libtranscribe.so'
      process.env.TRANSCRIBE_LIBRARY = join(unpacked, lib)
    }
  }
  await engine.initialize()
  loaded = { path, model: await engine.TranscribeModel.load(path) }
  return loaded.model
}

async function transcribe(job: Job): Promise<string> {
  const model = await load(job.model)
  const session = model.createSession()
  try {
    const limit = Math.min(session.limits.effectiveMaxAudioMs || 30_000, 30_000)
    const texts: string[] = []
    for (const part of splitAudio(job.pcm, job.rate, limit)) {
      texts.push((await session.run(part, { timestamps: 'none' })).text)
    }
    return joinText(texts)
  } finally {
    session.dispose()
  }
}

/** Frees the model before exiting: the Metal backend aborts if the process ends with it loaded. */
function shutdown(): never {
  loaded?.model.dispose()
  loaded = null
  process.exit(0)
}

process.parentPort.on('message', (e: { data: Job | Stop }) => {
  if ('stop' in e.data) shutdown()
  const job = e.data
  // One read at a time: live previews and the final read share the model.
  queue = queue
    .then(() => transcribe(job))
    .then(
      (text) => process.parentPort.postMessage({ id: job.id, text }),
      (err: unknown) =>
        process.parentPort.postMessage({
          id: job.id,
          error: err instanceof Error ? err.message : String(err)
        })
    )
})
