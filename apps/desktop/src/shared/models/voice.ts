/** The speech models Forge can download for voice typing. */
export type VoiceModelId = 'parakeet-v3' | 'parakeet-en' | 'whisper-small'

export interface VoiceModelInfo {
  id: VoiceModelId
  bytes: number
  installed: boolean
}

export interface VoiceStatus {
  /** False on systems the speech engine doesn't ship for (Windows on Arm). */
  supported: boolean
  models: VoiceModelInfo[]
}

/** Download progress for one model, pushed while it downloads. */
export interface VoiceProgress {
  id: VoiceModelId
  percent: number | null
  mb: number
  done?: boolean
  error?: string
}
