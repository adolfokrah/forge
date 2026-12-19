export const VOICE_RATE = 16_000
/** Ten minutes: the longest recording Forge turns into text (the main process refuses more). */
export const MAX_SAMPLES = VOICE_RATE * 600

export interface Recording {
  /** Everything said so far, as 16 kHz mono (it keeps recording). */
  snapshot: () => Float32Array
  /** How loud the voice is right now, 0 to 1. */
  level: () => number
  /** Stops the microphone and returns everything said. */
  stop: () => Float32Array
  cancel: () => void
}

const join = (chunks: Float32Array[]): Float32Array => {
  const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 0))
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.length
  }
  return out
}

/**
 * Records from the default microphone at 16 kHz mono (Chromium resamples).
 * A ScriptProcessor keeps it to plain code: an AudioWorklet module would need a script the
 * page's content policy doesn't allow. An analyser reads the volume for the wave.
 */
export async function startRecording(): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true }
  })
  const ctx = new AudioContext({ sampleRate: VOICE_RATE })
  const source = ctx.createMediaStreamSource(stream)
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 512
  const wave = new Float32Array(analyser.fftSize)
  const node = ctx.createScriptProcessor(2048, 1, 1)
  const chunks: Float32Array[] = []
  node.onaudioprocess = (e) => chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)))
  source.connect(analyser)
  source.connect(node)
  node.connect(ctx.destination)
  const close = (): void => {
    node.disconnect()
    analyser.disconnect()
    source.disconnect()
    stream.getTracks().forEach((t) => t.stop())
    void ctx.close()
  }
  return {
    snapshot: () => join(chunks),
    level: () => {
      analyser.getFloatTimeDomainData(wave)
      let sum = 0
      for (const v of wave) sum += v * v
      // Speech sits around 0.02–0.2 RMS; spread that over the bar height.
      return Math.min(1, Math.sqrt(sum / wave.length) * 6)
    },
    stop: () => {
      close()
      return join(chunks)
    },
    cancel: close
  }
}
