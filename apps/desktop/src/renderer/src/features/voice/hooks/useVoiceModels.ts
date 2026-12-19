import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { VoiceModelId, VoiceProgress, VoiceStatus } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

export const voiceStatusKey = ['voice-status'] as const

export interface VoiceModelsState {
  status: VoiceStatus | null
  /** The download in progress, if any, per model. */
  progress: Partial<Record<VoiceModelId, VoiceProgress>>
  install: (id: VoiceModelId) => Promise<void>
  remove: (id: VoiceModelId) => Promise<void>
}

/** The speech models: which are downloaded, live download progress, download and remove. */
export function useVoiceModels(): VoiceModelsState {
  const client = useQueryClient()
  const q = useQuery({
    queryKey: voiceStatusKey,
    queryFn: () => unwrap(window.forge.voice.status())
  })
  const [progress, setProgress] = useState<VoiceModelsState['progress']>({})
  useEffect(
    () =>
      window.forge.voice.onProgress((p) => {
        setProgress((all) => {
          const next = { ...all }
          if (p.done) delete next[p.id]
          else next[p.id] = p
          return next
        })
        if (p.done) void client.invalidateQueries({ queryKey: voiceStatusKey })
      }),
    [client]
  )
  return {
    status: q.data ?? null,
    progress,
    install: async (id) => {
      setProgress((all) => ({ ...all, [id]: { id, percent: 0, mb: 0 } }))
      await unwrap(window.forge.voice.install(id))
    },
    remove: async (id) => {
      await unwrap(window.forge.voice.remove(id))
      await client.invalidateQueries({ queryKey: voiceStatusKey })
    }
  }
}
