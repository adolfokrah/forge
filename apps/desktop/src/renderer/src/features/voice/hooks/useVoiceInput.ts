import { useEffect, useRef, useState } from 'react'
import { useAppSettings } from '@renderer/queries/settings'
import { unwrap } from '@renderer/lib/query'
import { appendDictation } from '../lib/models'
import { MAX_SAMPLES, startRecording, type Recording } from '../lib/record'
import { useVoiceModels, type VoiceModelsState } from './useVoiceModels'

export type VoicePhase = 'idle' | 'starting' | 'recording' | 'transcribing'

export interface VoiceInputState {
  phase: VoicePhase
  /** The words so far while recording (they may still change). */
  preview: string
  /** Reads the voice's volume while recording, for the wave. */
  level: (() => number) | null
  supported: boolean
  error: string | null
  /** A note that isn't a failure (it stopped at the time limit). */
  notice: string | null
  /** The one-time download prompt is open. */
  asking: boolean
  setAsking: (open: boolean) => void
  models: VoiceModelsState
  /** Stops recording (if it is) and writes the final words; nothing more comes after. */
  finish: () => void
  /** Mic button: starts, or stops and types what was said. Asks to download first if needed. */
  toggle: () => void
  download: () => void
}

/** Voice typing in the chat box: record, then turn it into text on this computer. */
export function useVoiceInput(text: string, setText: (text: string) => void): VoiceInputState {
  const models = useVoiceModels()
  const { voiceModel } = useAppSettings()
  const [phase, setPhase] = useState<VoicePhase>('idle')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const mounted = useRef(true)
  // The live loop finishes at the time limit; it reads the latest finish through here.
  const finishRef = useRef<() => Promise<void>>(async () => {})
  const [asking, setAsking] = useState(false)
  const rec = useRef<Recording | null>(null)
  const [preview, setPreview] = useState('')
  const [level, setLevel] = useState<(() => number) | null>(null)
  // What was in the box when the mic started: the words go after it, live and final.
  const before = useRef('')
  const write = useRef(setText)
  useEffect(() => {
    write.current = setText
  })
  const show = (words: string): void => write.current(appendDictation(before.current, words))
  const ready = models.status?.models.find((m) => m.id === voiceModel)?.installed ?? false

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      rec.current?.cancel()
      rec.current = null
    }
  }, [])

  // While recording, re-read everything said so far about once a second, so the words
  // show as they're spoken. A read still running is never doubled up.
  useEffect(() => {
    if (phase !== 'recording') return
    let busy = false
    let live = true
    const timer = setInterval(() => {
      const pcm = rec.current?.snapshot()
      if (!pcm) return
      // The longest recording Forge turns into text: finish there, and say so.
      if (pcm.length >= MAX_SAMPLES) {
        setNotice('Voice typing stops after 10 minutes. Start it again to keep going.')
        return void finishRef.current()
      }
      if (busy || pcm.length < 8000) return
      busy = true
      window.forge.voice
        .transcribe(pcm)
        .then((r) => {
          if (live && r.success && rec.current) {
            setPreview(r.data)
            show(r.data)
          }
        })
        .finally(() => (busy = false))
    }, 900)
    return () => {
      live = false
      clearInterval(timer)
    }
  }, [phase])

  const start = async (): Promise<void> => {
    setError(null)
    setNotice(null)
    // Busy until the microphone is open, so a second click can't open another.
    setPhase('starting')
    try {
      if (!(await unwrap(window.forge.voice.micAccess()))) {
        setPhase('idle')
        return setError(
          'Your computer blocked the microphone. Allow Forge under Microphone in your system’s Privacy settings, then try again.'
        )
      }
      const r = await startRecording()
      // The box went away while the microphone was opening: close it again.
      if (!mounted.current) return r.cancel()
      before.current = text
      rec.current = r
      setPreview('')
      setLevel(() => r.level)
      setPhase('recording')
    } catch (e) {
      const name = (e as Error).name
      setError(
        name === 'NotFoundError'
          ? 'No microphone found. Plug one in and try again.'
          : 'Forge couldn’t start the microphone. Try again.'
      )
      console.warn('[voice] microphone:', e)
      setPhase('idle')
    }
  }

  const finish = async (): Promise<void> => {
    const pcm = rec.current?.stop()
    rec.current = null
    setLevel(null)
    if (!pcm || pcm.length < 1600) return setPhase('idle')
    setPhase('transcribing')
    try {
      show(await unwrap(window.forge.voice.transcribe(pcm)))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setPreview('')
      setPhase('idle')
    }
  }

  useEffect(() => {
    finishRef.current = finish
  })

  return {
    phase,
    preview,
    level,
    supported: models.status?.supported ?? false,
    error,
    notice,
    asking,
    setAsking,
    models,
    finish: () => {
      if (phase === 'recording') void finish()
    },
    toggle: () => {
      if (phase === 'recording') return void finish()
      if (phase !== 'idle') return
      if (!ready) return setAsking(true)
      void start()
    },
    download: () => {
      setError(null)
      models.install(voiceModel).then(
        () => {
          setAsking(false)
          void start()
        },
        (e: Error) => setError(e.message)
      )
    }
  }
}
