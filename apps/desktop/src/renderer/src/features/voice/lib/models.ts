import type { VoiceModelId } from '@shared/models'

/** How each speech model is shown: name and what it's good at. */
export const VOICE_MODEL_INFO: Record<VoiceModelId, { name: string; hint: string }> = {
  'parakeet-v3': {
    name: 'Parakeet v3',
    hint: 'Fast and accurate in English and 24 European languages'
  },
  'parakeet-en': { name: 'Parakeet English', hint: 'The most accurate for English only' },
  'whisper-small': { name: 'Whisper Small', hint: 'Many languages in a smaller download' }
}

export const VOICE_MODEL_IDS = Object.keys(VOICE_MODEL_INFO) as VoiceModelId[]

export const megabytes = (bytes: number): string => `${Math.round(bytes / 1_000_000)} MB`

/** Adds dictated words after what's already typed, with one space between. */
export const appendDictation = (text: string, words: string): string =>
  !words ? text : !text.trim() ? words : `${text.replace(/\s+$/, '')} ${words}`
