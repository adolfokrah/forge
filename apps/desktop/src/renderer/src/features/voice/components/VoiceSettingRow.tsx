import { Microphone } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select'
import { useAppSettings, useSetAppSettings } from '@renderer/queries/settings'
import type { VoiceModelId } from '@shared/models'
import { SettingRow } from '@renderer/features/settings/components/layout/SettingRow'
import { useVoiceModels } from '../hooks/useVoiceModels'
import { megabytes, VOICE_MODEL_IDS, VOICE_MODEL_INFO } from '../lib/models'

/** Settings › AI helpers: which speech model voice typing uses, and removing its download. */
export function VoiceSettingRow(): React.JSX.Element | null {
  const { voiceModel } = useAppSettings()
  const save = useSetAppSettings()
  const { status, progress, remove } = useVoiceModels()
  if (!status?.supported) return null
  const current = status.models.find((m) => m.id === voiceModel)
  const downloading = progress[voiceModel]
  const state = downloading
    ? `Downloading… ${downloading.percent ?? 0}%`
    : current?.installed
      ? `Downloaded (${megabytes(current.bytes)}).`
      : `Downloads ${megabytes(current?.bytes ?? 0)} the first time you use the mic.`
  return (
    <SettingRow
      title="Voice typing"
      icon={Microphone}
      description={`${VOICE_MODEL_INFO[voiceModel].hint}. Runs on this computer. ${state}`}
    >
      {current?.installed && !downloading && (
        <Button variant="ghost" size="sm" onClick={() => void remove(voiceModel)}>
          Remove
        </Button>
      )}
      <Select value={voiceModel} onValueChange={(v) => save({ voiceModel: v as VoiceModelId })}>
        <SelectTrigger size="sm" className="w-[180px]" aria-label="Speech model">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {VOICE_MODEL_IDS.map((id) => (
            <SelectItem key={id} value={id}>
              {VOICE_MODEL_INFO[id].name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </SettingRow>
  )
}
