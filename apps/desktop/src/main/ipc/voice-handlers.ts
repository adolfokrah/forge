import { ipcMain, systemPreferences } from 'electron'
import { z } from 'zod'
import { err, toResult } from '../lib/result'
import { emit } from '../lib/events'
import { getAppSettings } from '../services/settings/app-settings'
import { installVoiceModel, removeVoiceModel, voiceStatus } from '../services/voice/models'
import { transcribe } from '../services/voice/transcriber'

const ModelId = z.enum(['parakeet-v3', 'parakeet-en', 'whisper-small'])
// At most 10 minutes of 16 kHz audio per recording.
const Audio = z.instanceof(Float32Array).refine((a) => a.length > 0 && a.length <= 16_000 * 600)

/** Voice typing: the speech models and turning recordings into text. */
export function registerVoiceHandlers(): void {
  // macOS only lets the app hear the microphone after it asks the system (one prompt,
  // remembered); Windows and Linux need no step here.
  ipcMain.handle('voice:mic-access', () =>
    toResult('VOICE_MIC_FAILED', async () =>
      process.platform === 'darwin' ? systemPreferences.askForMediaAccess('microphone') : true
    )
  )
  ipcMain.handle('voice:status', () => toResult('VOICE_STATUS_FAILED', () => voiceStatus()))
  ipcMain.handle('voice:install', (_e, id: unknown) => {
    const p = ModelId.safeParse(id)
    if (!p.success) return err('Unknown voice model.', 'INVALID_MODEL')
    return toResult('VOICE_INSTALL_FAILED', async () => {
      try {
        await installVoiceModel(p.data, (percent, mb) =>
          emit('voice:progress', { id: p.data, percent, mb })
        )
        emit('voice:progress', { id: p.data, percent: 100, mb: 0, done: true })
      } catch (e) {
        emit('voice:progress', { id: p.data, percent: null, mb: 0, error: (e as Error).message })
        throw e
      }
      return null
    })
  })
  ipcMain.handle('voice:remove', (_e, id: unknown) => {
    const p = ModelId.safeParse(id)
    if (!p.success) return err('Unknown voice model.', 'INVALID_MODEL')
    return toResult('VOICE_REMOVE_FAILED', async () => {
      await removeVoiceModel(p.data)
      return null
    })
  })
  ipcMain.handle('voice:transcribe', (_e, pcm: unknown) => {
    const p = Audio.safeParse(pcm)
    if (!p.success) return err('That recording couldn’t be read.', 'INVALID_AUDIO')
    return toResult('VOICE_TRANSCRIBE_FAILED', () =>
      transcribe(getAppSettings().voiceModel, p.data, 16_000)
    )
  })
}
